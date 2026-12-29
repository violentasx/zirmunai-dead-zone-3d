import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GAME_DATA, loadMetaProgress, saveMetaProgress, getMetaCost } from './game-data.js';
import { SFX } from './audio.js';
import { buildZirmunaiWorld } from './world-builder.js';

const container = document.getElementById('canvas-host');
const minimapBox = document.getElementById('minimap-box');
const minimapCanvas = document.getElementById('minimap-canvas');
const rctx = minimapCanvas.getContext('2d');
const minimap121Dist = document.getElementById('minimap-121-dist');
const btnMinimapSize = document.getElementById('btn-minimap-size');

// HUD refs
const hudWave = document.getElementById('hud-wave');
const hudEnemies = document.getElementById('hud-enemies');
const hudKills = document.getElementById('hud-kills');
const hudCoins = document.getElementById('hud-coins');
const hudTime = document.getElementById('hud-time');
const hudLocation = document.getElementById('hud-location');
const hpFill = document.getElementById('hp-fill');
const hpText = document.getElementById('hp-text');
const armorFill = document.getElementById('armor-fill');
const armorText = document.getElementById('armor-text');
const xpFill = document.getElementById('xp-fill');
const xpText = document.getElementById('xp-text');
const lvlNum = document.getElementById('lvl-num');
const hudMedkits = document.getElementById('hud-medkits');
const hudTurrets = document.getElementById('hud-turrets');
const hudDrone = document.getElementById('hud-drone');
const weaponSlotsEl = document.getElementById('weapon-slots');
const activeWeaponNameEl = document.getElementById('active-weapon-name');
const ammoMagEl = document.getElementById('ammo-mag');
const ammoReserveEl = document.getElementById('ammo-reserve');
const reloadHintEl = document.getElementById('reload-hint');
const bossBarWrap = document.getElementById('boss-bar-wrap');
const bossNameEl = document.getElementById('boss-name');
const bossFillEl = document.getElementById('boss-fill');
const toastFeed = document.getElementById('toast-feed');
const floatingLayer = document.getElementById('floating-layer');
const loadingBanner = document.getElementById('loading-banner');

// Ability HUD buttons
const meleeBtn = document.getElementById('ability-melee');
const meleeNameEl = document.getElementById('melee-name');
const meleeCdEl = document.getElementById('melee-cd');
const superBtn = document.getElementById('ability-super');
const superNameEl = document.getElementById('super-name');
const superCdEl = document.getElementById('super-cd');

// Overlays & Modals
const startScreen = document.getElementById('start-screen');
const heroGrid = document.getElementById('hero-grid');
const startMetaCoins = document.getElementById('start-meta-coins');
const startBestWave = document.getElementById('start-best-wave');
const startBestKills = document.getElementById('start-best-kills');
const showcaseHeroName = document.getElementById('showcase-hero-name');
const showcaseHeroSkills = document.getElementById('showcase-hero-skills');
const gameoverScreen = document.getElementById('gameover-screen');
const gameoverStats = document.getElementById('gameover-stats');
const gameoverMetaGrid = document.getElementById('gameover-meta-grid');
const gameoverCoinsEl = document.getElementById('gameover-coins');

const draftDialog = document.getElementById('draft-dialog');
const draftTitle = document.getElementById('draft-title');
const draftSub = document.getElementById('draft-sub');
const draftCards = document.getElementById('draft-cards');

const armoryDialog = document.getElementById('armory-dialog');
const armoryCoinsEl = document.getElementById('armory-coins');
const armoryGrid = document.getElementById('armory-grid');

const btnArmoryStart = document.getElementById('btn-armory-start');
const btnCloseArmory = document.getElementById('btn-close-armory');
const btnBlood = document.getElementById('btn-blood');
const btnNvg = document.getElementById('btn-nvg');
const btnMute = document.getElementById('btn-mute');
const btnZoomOut = document.getElementById('btn-zoom-out');
const btnZoomIn = document.getElementById('btn-zoom-in');
const btnStart = document.getElementById('btn-start');
const btnRestart = document.getElementById('btn-restart');
const btnBackMenu = document.getElementById('btn-back-menu');

// --- Mobile Detection, Touch Controls Refs & 60 FPS Performance Profile ---
const isMobile = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window || navigator.maxTouchPoints > 0;
let mobileControlsActive = isMobile;
if (isMobile) document.body.classList.add('mobile-mode');

const MAX_ACTIVE_ENEMIES = isMobile ? 95 : 190;
const MAX_GIBS = isMobile ? 90 : 260;
const MAX_CORPSES = isMobile ? 75 : 180;
let frameCounter = 0;

const mobileControlsEl = document.getElementById('mobile-controls');
const joyMoveZone = document.getElementById('joy-move-zone');
const joyMoveKnob = document.getElementById('joy-move-knob');
const joyAimZone = document.getElementById('joy-aim-zone');
const joyAimKnob = document.getElementById('joy-aim-knob');
const mBtnAutoAim = document.getElementById('m-btn-autoaim');
const mBtnReload = document.getElementById('m-btn-reload');
const mBtnMedkit = document.getElementById('m-btn-medkit');
const mMedkitCnt = document.getElementById('m-medkit-cnt');
const mBtnTurret = document.getElementById('m-btn-turret');
const mTurretCnt = document.getElementById('m-turret-cnt');
const mBtnMelee = document.getElementById('m-btn-melee');
const mMeleeCd = document.getElementById('m-melee-cd');
const mBtnSuper = document.getElementById('m-btn-super');
const mSuperCd = document.getElementById('m-super-cd');

const touchState = {
  moveId: null, moveX: 0, moveZ: 0,
  aimId: null, aimX: 0, aimZ: 0, firing: false,
  autoAim: true,
  pinchDist: 0
};

function syncMobileControlsVisibility() {
  if (!mobileControlsEl) return;
  const shouldShow = mobileControlsActive && running && !paused && !draftDialog.open && !armoryDialog.open;
  mobileControlsEl.classList.toggle('hidden', !shouldShow);
}

// --- Three.js Renderer, Scene & Isometric 3D Camera ---
const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = isMobile ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8bc0e8);
scene.fog = new THREE.FogExp2(0x8bc0e8, 0.0022);

const camera = new THREE.PerspectiveCamera(isMobile ? 54 : 48, window.innerWidth / window.innerHeight, 0.5, 1050);
let camDistance = isMobile ? 46 : 54; // Wide zoom range: 20m close action -> 165m full Žirmūnai bird's-eye!
let camYaw = 0;
const camPitch = 0.88;

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Dynamic Day → Sunset → Twilight → Horror Night Lighting ---
const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3b4d38, 1.55);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff4d6, 2.3);
sunLight.position.set(60, 105, 45);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 260;
const dCam = isMobile ? 85 : 110;
sunLight.shadow.camera.left = -dCam;
sunLight.shadow.camera.right = dCam;
sunLight.shadow.camera.top = dCam;
sunLight.shadow.camera.bottom = -dCam;
sunLight.shadow.bias = -0.0006;
scene.add(sunLight);
scene.add(sunLight.target);

// Player tactical flashlight (automatically ramps up as dusk & night fall!)
const flashlight = new THREE.SpotLight(0xfff1d6, 0, 70, Math.PI / 3.8, 0.55, 1.05);
flashlight.castShadow = !isMobile;
if (!isMobile) {
  flashlight.shadow.mapSize.set(1024, 1024);
  flashlight.shadow.camera.near = 1;
  flashlight.shadow.camera.far = 70;
}
scene.add(flashlight);
scene.add(flashlight.target);

const playerAura = new THREE.PointLight(0x9ec5ff, 0, 18, 1.3);
scene.add(playerAura);

const muzzleLight = new THREE.PointLight(0xffb300, 0, 34, 1.2);
scene.add(muzzleLight);

const explosionLight = new THREE.PointLight(0xff6d00, 0, 52, 1.2);
scene.add(explosionLight);

// 4 dynamic Streetlamp PointLights (turn on automatically at dusk/night!)
const streetLights = [];
for (let i = 0; i < 4; i++) {
  const sl = new THREE.PointLight(0xffbe6b, 0, 44, 1.25);
  sl.position.set(0, 7.2, 0);
  scene.add(sl);
  streetLights.push(sl);
}

// Groups
const entityGroup = new THREE.Group();
scene.add(entityGroup);
const fxGroup = new THREE.Group();
scene.add(fxGroup);
const corpseGroup = new THREE.Group();
scene.add(corpseGroup);

// Crisp Ground Aim Reticle (larger to match scaled-up hero & monsters!)
const aimReticle = new THREE.Mesh(
  new THREE.RingGeometry(0.75, 1.08, 24),
  new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthTest: false })
);
aimReticle.rotation.x = -Math.PI / 2;
aimReticle.position.y = 0.25;
scene.add(aimReticle);

// Load our Blender-sculpted 3D Hero GLB model!
const gltfLoader = new GLTFLoader();
let blenderHeroTemplate = null;
let menuPreviewMesh = null;

function refreshMenuHeroPreview() {
  if (running || !world) return;
  if (menuPreviewMesh) { scene.remove(menuPreviewMesh); menuPreviewMesh = null; }
  const h = getHeroDef(selectedHeroId);
  menuPreviewMesh = createHeroMesh(h);
  menuPreviewMesh.position.set(world.spawnPoint.x, 0, world.spawnPoint.z);
  menuPreviewMesh.scale.setScalar(2.4);
  scene.add(menuPreviewMesh);
}

gltfLoader.load('./models/hero_viktoras.glb', (gltf) => {
  blenderHeroTemplate = gltf.scene;
  blenderHeroTemplate.traverse((obj) => {
    if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; }
  });
  refreshMenuHeroPreview();
}, undefined, () => { /* fallback procedural hero remains active */ });

// --- High-Detail 3D Character, Zombie, Boss & Turret Models ---
function createHeroMesh(hero) {
  const g = new THREE.Group();
  const flashCone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.05, 8), new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.92 }));
  flashCone.rotation.x = Math.PI / 2;
  flashCone.position.set(0.20, 1.29, 1.25);
  flashCone.visible = false;

  const superDome = new THREE.Mesh(
    new THREE.SphereGeometry(hero.super.kind === 'emp_storm' ? 9.5 : 1.55, 20, 14),
    new THREE.MeshBasicMaterial({ color: hero.super.color, transparent: true, opacity: 0.18, wireframe: hero.super.kind === 'emp_storm', side: THREE.DoubleSide })
  );
  superDome.position.y = 1.1;
  superDome.visible = false;

  if (blenderHeroTemplate) {
    const model = blenderHeroTemplate.clone(true);
    // Tint primary olive armor & visor to match the chosen hero (Viktoras/Gediminas/Aistė)!
    model.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.material = obj.material.clone();
        const mName = obj.material.name || '';
        if (mName.includes('Armor_Olive')) obj.material.color.set(hero.color);
        if (mName.includes('Visor_Glow')) {
          obj.material.color.set(hero.visorColor);
          if (obj.material.emissive) obj.material.emissive.set(hero.visorColor);
        }
      }
    });
    const dummyLeg = new THREE.Object3D();
    const dummyGun = new THREE.Object3D();
    g.add(model, flashCone, superDome);
    g.scale.setScalar(1.85);
    g.userData = { legL: dummyLeg, legR: dummyLeg, armorMat: null, gun: dummyGun, flashCone, superDome, isBlenderHero: true, model };
    return g;
  }

  const legGeo = new THREE.BoxGeometry(0.28, 0.72, 0.28);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
  const legL = new THREE.Mesh(legGeo, legMat); legL.position.set(-0.2, 0.36, 0); legL.castShadow = true;
  const legR = new THREE.Mesh(legGeo, legMat); legR.position.set(0.2, 0.36, 0); legR.castShadow = true;

  const armorMat = new THREE.MeshStandardMaterial({ color: hero.color, roughness: 0.45, metalness: 0.35 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.86, 0.48), armorMat);
  torso.position.y = 1.12; torso.castShadow = true;

  const padGeo = new THREE.BoxGeometry(0.26, 0.28, 0.42);
  const padL = new THREE.Mesh(padGeo, armorMat); padL.position.set(-0.52, 1.38, 0); padL.castShadow = true;
  const padR = new THREE.Mesh(padGeo, armorMat); padR.position.set(0.52, 1.38, 0); padR.castShadow = true;
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.24), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 }));
  pack.position.set(0, 1.15, -0.34); pack.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.45 }));
  head.position.y = 1.76; head.castShadow = true;

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.13, 0.16), new THREE.MeshBasicMaterial({ color: hero.visorColor }));
  visor.position.set(0, 1.78, 0.21);

  const gun = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 1.22), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.82, roughness: 0.25 }));
  gun.position.set(0.42, 1.18, 0.6); gun.castShadow = true;
  flashCone.position.set(0.42, 1.18, 1.55);

  g.add(legL, legR, torso, padL, padR, pack, head, visor, gun, flashCone, superDome);
  g.scale.setScalar(1.85);
  g.userData = { legL, legR, armorMat, gun, flashCone, superDome };
  return g;
}

// 3D AI Squad Team Member Model (Komandos narys — bright tactical blue/cyan armor!)
function createTeammateMesh(accentHex) {
  const g = new THREE.Group();
  const legGeo = new THREE.BoxGeometry(0.26, 0.7, 0.26);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
  const legL = new THREE.Mesh(legGeo, legMat); legL.position.set(-0.19, 0.35, 0); legL.castShadow = true;
  const legR = new THREE.Mesh(legGeo, legMat); legR.position.set(0.19, 0.35, 0); legR.castShadow = true;

  const armorMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45, metalness: 0.35 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.82, 0.44), armorMat);
  torso.position.y = 1.1; torso.castShadow = true;

  const padGeo = new THREE.BoxGeometry(0.22, 0.24, 0.38);
  const padL = new THREE.Mesh(padGeo, armorMat); padL.position.set(-0.48, 1.34, 0);
  const padR = new THREE.Mesh(padGeo, armorMat); padR.position.set(0.48, 1.34, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.35, metalness: 0.4 }));
  head.position.y = 1.72; head.castShadow = true;

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.15), new THREE.MeshBasicMaterial({ color: accentHex }));
  visor.position.set(0, 1.74, 0.19);

  const gun = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 1.12), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.25 }));
  gun.position.set(0.38, 1.15, 0.56); gun.castShadow = true;

  // Blue tactical ring beneath teammate feet + crisp name badge!
  const allyRing = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.72, 20),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
  );
  allyRing.rotation.x = -Math.PI / 2;
  allyRing.position.y = 0.12;

  g.add(legL, legR, torso, padL, padR, head, visor, gun, allyRing);
  g.scale.setScalar(1.72);
  g.userData = { legL, legR, armorMat };
  return g;
}

function makeSmallTagSprite(text, bg = 'rgba(2, 132, 199, 0.86)', border = '#bae6fd') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.strokeStyle = border; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(6, 8, 244, 48, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 28px "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 33);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(2.8, 0.7, 1);
  return sp;
}

function createDroneMesh(colorHex) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 1), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.25 }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.09, 6, 20), new THREE.MeshBasicMaterial({ color: colorHex }));
  ring.rotation.x = Math.PI / 2;
  g.add(hull, ring);
  return g;
}

function createTurretMesh() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.45, 8), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 }));
  base.position.y = 0.22; base.castShadow = true;
  const head = new THREE.Group();
  head.position.y = 0.95;
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.52, 0.85), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.3 }));
  housing.castShadow = true;
  const barrel1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.35, 6), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 }));
  barrel1.rotation.x = Math.PI / 2; barrel1.position.set(-0.14, 0, 0.72);
  const barrel2 = barrel1.clone(); barrel2.position.x = 0.14;
  const sensor = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  sensor.position.set(0, 0.32, 0.2);
  head.add(housing, barrel1, barrel2, sensor);
  g.add(base, head);
  g.scale.setScalar(1.55);
  g.userData = { head };
  return g;
}

function createZombieMesh(arch, tier, isBoss) {
  const g = new THREE.Group();
  const sc = arch.scale * (isBoss ? 1.45 : 1.0);
  const skinMat = new THREE.MeshStandardMaterial({ color: tier.skin, roughness: 0.76 });
  const clothMat = new THREE.MeshStandardMaterial({ color: tier.clothes, roughness: 0.86 });
  const accentMat = new THREE.MeshBasicMaterial({ color: isBoss ? '#ff3d00' : tier.accent });

  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.24), clothMat); legL.position.set(-0.19, 0.34, 0); legL.castShadow = true;
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.24), clothMat); legR.position.set(0.19, 0.34, 0); legR.castShadow = true;

  const bodyW = arch.id === 'juggernaut_tank' ? 1.12 : arch.id === 'feral_brute' ? 0.78 : 0.62;
  const bodyH = arch.id === 'infected_runner' ? 0.68 : 0.86;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, 0.44), clothMat);
  torso.position.y = 1.05;
  if (arch.id === 'infected_runner' || arch.id === 'toxic_spitter') torso.rotation.x = 0.34;
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), skinMat);
  head.position.set(0, 1.62, arch.id === 'infected_runner' ? 0.16 : 0.04);
  head.castShadow = true;

  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.06), accentMat); eyeL.position.set(-0.1, 1.66, 0.23);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.1;

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.19, 0.76), skinMat); armL.position.set(-bodyW * 0.56, 1.18, 0.34); armL.castShadow = true;
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.19, 0.76), skinMat); armR.position.set(bodyW * 0.56, 1.18, 0.34); armR.castShadow = true;

  g.add(legL, legR, torso, head, eyeL, eyeR, armL, armR);

  let armorPlates = null;
  if (arch.id === 'armed_infected') {
    const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.98), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8 }));
    rifle.position.set(0.44, 1.12, 0.58);
    g.add(rifle);
  } else if (arch.id === 'toxic_spitter') {
    const sac = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 6), new THREE.MeshBasicMaterial({ color: 0x84cc16 }));
    sac.position.set(0, 1.28, -0.28);
    g.add(sac);
  } else if (arch.id === 'juggernaut_tank' || isBoss) {
    armorPlates = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.26, 0.58, 0.6),
      new THREE.MeshStandardMaterial({ color: isBoss ? 0x7f1d1d : 0x94a3b8, metalness: 0.75, roughness: 0.3 })
    );
    armorPlates.position.set(0, 1.28, 0);
    g.add(armorPlates);
  }

  if (isBoss) {
    // Glowing Boss Ring under feet
    const bossRing = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.45, 24),
      new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
    );
    bossRing.rotation.x = -Math.PI / 2;
    bossRing.position.y = 0.14;
    g.add(bossRing);
  }

  g.scale.setScalar(sc);
  g.userData = { legL, legR, armL, armR, skinMat, clothMat, armorPlates };
  return g;
}

// --- Global Persistent Meta & Run State ---
let meta = loadMetaProgress();
let world = null;
let state = null;
let selectedHeroId = 'commando';
let bloodMode = 'red';
let nvgEnabled = false;
let running = false;
let paused = false;
let draftQueue = []; // handles back-to-back level-up + boss legendary drafts cleanly!

const keys = Object.create(null);
const mouse = { ndcX: 0, ndcY: 0, worldX: 0, worldZ: 0, down: false };
const raycaster = new THREE.Raycaster();
const groundPlaneMath = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const rayHit = new THREE.Vector3();

function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }
function getWeaponDef(id) { return GAME_DATA.weapons.find((w) => w.id === id); }
function getHeroDef(id) { return GAME_DATA.heroes.find((h) => h.id === id) || GAME_DATA.heroes[0]; }
function metaLvl(id) { return Number(meta.upgrades[id]) || 0; }

function toast(msg, kind = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.textContent = msg;
  toastFeed.appendChild(el);
  setTimeout(() => el.remove(), 2700);
}

function clearDynamicGroups() {
  for (const grp of [entityGroup, fxGroup, corpseGroup]) {
    while (grp.children.length > 0) grp.remove(grp.children[0]);
  }
}

// --- Dynamic Day → Sunset → Twilight → Horror Night Cycle ---
const SKY_DAY = new THREE.Color(0x8bc0e8);
const SKY_SUNSET = new THREE.Color(0xc96c3e);
const SKY_TWILIGHT = new THREE.Color(0x1b2340);
const SKY_NIGHT = new THREE.Color(0x070c16);
const SKY_BLOOD = new THREE.Color(0x17060c);

const SUN_DAY = new THREE.Color(0xfff5dc);
const SUN_SUNSET = new THREE.Color(0xff944d);
const SUN_NIGHT = new THREE.Color(0x7aa7e0);

const HEMI_SKY_DAY = new THREE.Color(0xdbeafe);
const HEMI_SKY_NIGHT = new THREE.Color(0x3a5a8a);
const HEMI_GND_DAY = new THREE.Color(0x41593c);
const HEMI_GND_NIGHT = new THREE.Color(0x121b24);

const tmpColor = new THREE.Color();

function getDarknessLevel() {
  if (!state) return 0; // Title screen = crisp sunny Lithuanian day!
  // Starts at 0.0 (Day Wave 1), smoothly darkens across Waves 1..10 & Levels 1..12
  const waveProg = (state.wave - 1) / 8.5;
  const lvlProg = (state.player.level - 1) / 14;
  return clamp(Math.max(waveProg, lvlProg * 0.85), 0, 1);
}

function getTimePhaseLabel(d) {
  if (d < 0.22) return '☀️ DIENA';
  if (d < 0.48) return '🌇 SAULĖLYDIS';
  if (d < 0.74) return '🌆 SUTEMOS';
  if (d < 0.93) return '🌙 NAKTIS';
  return '🩸 KRUVINA NAKTIS';
}

function updateEnvironmentAtmosphere(darkness) {
  if (world) world.setNightGlowFactor(darkness);

  if (nvgEnabled) {
    scene.background.setHex(0x0d2f18);
    scene.fog.color.setHex(0x0d2f18);
    scene.fog.density = 0.0034;
    hemiLight.color.setHex(0x86efac);
    hemiLight.groundColor.setHex(0x166534);
    hemiLight.intensity = 3.2;
    sunLight.color.setHex(0xbbf7d0);
    sunLight.intensity = 1.65;
    flashlight.intensity = 45;
    playerAura.intensity = 10;
    renderer.toneMappingExposure = 1.42;
    return;
  }

  // Smooth multi-stop Sky & Fog transition
  if (darkness < 0.38) {
    tmpColor.copy(SKY_DAY).lerp(SKY_SUNSET, darkness / 0.38);
  } else if (darkness < 0.7) {
    tmpColor.copy(SKY_SUNSET).lerp(SKY_TWILIGHT, (darkness - 0.38) / 0.32);
  } else if (darkness < 0.92) {
    tmpColor.copy(SKY_TWILIGHT).lerp(SKY_NIGHT, (darkness - 0.7) / 0.22);
  } else {
    tmpColor.copy(SKY_NIGHT).lerp(SKY_BLOOD, (darkness - 0.92) / 0.08);
  }

  scene.background.copy(tmpColor);
  scene.fog.color.copy(tmpColor);
  // Reduce fog density gracefully when zoomed way out so all Žirmūnai blocks & house numbers stay sharp!
  const zoomFogScale = clamp(50 / Math.max(42, camDistance), 0.32, 1.0);
  scene.fog.density = (0.0018 + darkness * 0.0044) * zoomFogScale;

  // Hemisphere light
  hemiLight.color.copy(HEMI_SKY_DAY).lerp(HEMI_SKY_NIGHT, darkness);
  hemiLight.groundColor.copy(HEMI_GND_DAY).lerp(HEMI_GND_NIGHT, darkness);
  hemiLight.intensity = 1.65 - darkness * 0.65;

  // Sun lowers toward sunset then becomes cold moonlight
  if (darkness < 0.45) {
    sunLight.color.copy(SUN_DAY).lerp(SUN_SUNSET, darkness / 0.45);
    sunLight.intensity = 2.35 - (darkness / 0.45) * 0.85;
  } else {
    sunLight.color.copy(SUN_SUNSET).lerp(SUN_NIGHT, (darkness - 0.45) / 0.55);
    sunLight.intensity = 1.5 - ((darkness - 0.45) / 0.55) * 0.7;
  }

  // Flashlight & streetlamps progressively turn ON as dusk hits!
  const nightLampBlend = clamp((darkness - 0.26) / 0.52, 0, 1);
  flashlight.intensity = nightLampBlend * 185;
  playerAura.intensity = nightLampBlend * 15;
  renderer.toneMappingExposure = 1.12 + nightLampBlend * 0.06;

  return nightLampBlend;
}

// --- Initialize New Roguelike Run (applying ALL Permanent Meta Upgrades!) ---
function initRun() {
  clearDynamicGroups();
  floatingLayer.innerHTML = '';
  world.clearDecals();
  draftQueue = [];

  for (const b of world.barrels) { b.exploded = false; b.hp = 30; b.mesh.visible = true; }
  for (const c of world.crates) { c.hp = 45; c.mesh.visible = true; }

  const hero = getHeroDef(selectedHeroId);
  const playerMesh = createHeroMesh(hero);
  entityGroup.add(playerMesh);

  // Apply Permanent Meta-Upgrades bought after previous deaths!
  const bonusHp = metaLvl('meta_hp') * 25;
  const bonusArmor = metaLvl('meta_armor') * 35;
  const armorAbs = Math.min(0.88, 0.5 + metaLvl('meta_armor') * 0.04);
  const dmgMeta = 1 + metaLvl('meta_dmg') * 0.12;
  const fireRateMeta = 1 + metaLvl('meta_firerate') * 0.08;
  const speedMeta = 1 + metaLvl('meta_speed') * 0.06;
  const coinMeta = 1 + metaLvl('meta_greed') * 0.22;
  const magnetBonus = metaLvl('meta_greed') * 1.4;
  const ammoMeta = 1 + metaLvl('meta_ammo') * 0.35;
  const bonusMedkits = metaLvl('meta_ammo');
  const superCdMeta = Math.pow(0.92, metaLvl('meta_super'));
  const superDmgMeta = 1 + metaLvl('meta_super') * 0.2;

  const ownedWeapons = {};
  for (const wid of Object.values(hero.startWeapons)) {
    if (wid) ownedWeapons[wid] = true;
  }
  const magAmmo = {};
  for (const w of GAME_DATA.weapons) magAmmo[w.id] = w.magSize;

  nvgEnabled = false;
  btnNvg.textContent = '[F] NVG: IŠJ.';

  const sp = world.spawnPoint;
  playerMesh.position.set(sp.x, 0, sp.z);

  const maxHp = hero.baseHp + bonusHp;
  const maxArmor = hero.baseArmor + bonusArmor;

  state = {
    time: 0,
    wave: 1,
    waveTimer: 1.6,
    toSpawn: 38,
    spawnCd: 0.2,
    kills: 0,
    runCoins: 0,
    bossesKilled: 0,
    homeClaimedWave: 0,
    homeTurretSpawned: false,
    shake: 0,
    camTarget: new THREE.Vector3(sp.x, 0, sp.z),
    explosionLightTimer: 0,
    airstrikeQueue: [],
    floatingTexts: [],
    gibs: [],
    player: {
      hero,
      x: sp.x, z: sp.z, r: 1.05,
      angle: 0, walkPhase: 0,
      mesh: playerMesh,
      hp: maxHp, maxHp,
      armor: maxArmor, maxArmor,
      armorAbsorption: armorAbs,
      xp: 0, level: 1, nextXp: 165,
      medkits: 2 + bonusMedkits,
      activeSlot: hero.startSlot,
      slotWeapons: { ...hero.startWeapons },
      ownedWeapons,
      magAmmo,
      reserveAmmo: {
        infinite: 9999,
        pistol: Math.round(110 * ammoMeta),
        shells: Math.round(40 * ammoMeta),
        rifle: Math.round(240 * ammoMeta),
        rockets: Math.round(6 * ammoMeta),
        energy: Math.round(80 * ammoMeta),
        fuel: Math.round(120 * ammoMeta)
      },
      mods: {
        dmgMult: dmgMeta,
        fireRateMult: fireRateMeta,
        speedMult: speedMeta,
        critChance: hero.id === 'shadow' ? 0.16 : 0.06,
        critMult: 1.7,
        bonusPierce: 0,
        bonusPellets: 0,
        reloadMult: 1.0,
        lifeOnKill: 0,
        meleeDmgMult: 1.0,
        meleeCdMult: 1.0,
        superCdMult: superCdMeta,
        superDmgMult: superDmgMeta,
        coinMult: coinMeta,
        magnetRange: 7.2 + magnetBonus,
        chainLightning: false,
        explosiveKills: false,
        shotsFired: 0
      },
      fireCd: 0,
      reloadTimer: 0,
      muzzleFlash: 0,
      hurtFlash: 0,
      meleeCd: 0,
      superCd: 0,
      superActiveTimer: 0,
      empTickTimer: 0,
      turretCharges: 0,
      drone: null
    },
    enemies: [],
    teammates: [],
    turrets: [],
    bullets: [],
    enemyBullets: [],
    particles: [],
    rings: [],
    lightningBolts: [],
    pickups: [],
    corpses: []
  };

  // Spawn 2 loyal AI Squad Teammates (Komandos nariai!) right beside the player
  const squadDefs = [
    { name: 'Mantas', role: 'assault', offsetX: -4.2, offsetZ: 2.5, fireRateRpm: 360, damage: 22, range: 28, color: '#38bdf8' },
    { name: 'Tomas', role: 'medic', offsetX: 4.2, offsetZ: 2.5, fireRateRpm: 240, damage: 30, range: 24, color: '#22d3ee' }
  ];
  for (const sd of squadDefs) {
    const safe = world.findSafeOpenPoint(sp.x + sd.offsetX, sp.z + sd.offsetZ, 1.6);
    const mesh = createTeammateMesh(sd.color);
    const tag = makeSmallTagSprite(sd.name.toUpperCase());
    tag.position.set(0, 2.35, 0);
    mesh.add(tag);
    mesh.position.set(safe.x, 0, safe.z);
    entityGroup.add(mesh);
    state.teammates.push({
      ...sd,
      x: safe.x, z: safe.z, r: 0.95,
      hp: 160, maxHp: 160,
      angle: 0, walkPhase: 0,
      fireCd: 0.4, healCd: 4.0, reviveTimer: 0,
      mesh
    });
  }

  meleeNameEl.textContent = hero.melee.name;
  superNameEl.textContent = hero.super.name;

  updateEnvironmentAtmosphere(0);
  renderWeaponSlots();
  updateHud();
  toast(`☀️ DIENA ŽIRMŪNUOSE — ${hero.name.toUpperCase()} PASIRUOŠĘS!`, 'info');
}

// --- 3D VFX Helpers (Particles, Flying Gore Gibs/Brains, Shockwave Rings, Lightning Arcs) ---
const partGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
const gibChunkGeo = new THREE.DodecahedronGeometry(0.26, 0);
const brainChunkGeo = new THREE.IcosahedronGeometry(0.24, 1);
const boneGibGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.55, 5);
const bulletGeo = new THREE.BoxGeometry(0.18, 0.18, 1.15);
const orbGeo = new THREE.SphereGeometry(0.38, 8, 6);
const coinGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.14, 14);
const pickupGeo = new THREE.BoxGeometry(0.9, 0.72, 0.9);
const projVec = new THREE.Vector3();

const matGibFleshRed = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.4, metalness: 0.08 });
const matGibBrain = new THREE.MeshStandardMaterial({ color: 0xe8798a, roughness: 0.32, metalness: 0.05 });
const matGibBone = new THREE.MeshStandardMaterial({ color: 0xe5e0d0, roughness: 0.65 });
const matGibAlien = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35, emissive: 0x14532d, emissiveIntensity: 0.35 });
const matGibBrainAlien = new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.3, emissive: 0x4d7c0f, emissiveIntensity: 0.4 });

// Alien Shooter 2-style exploding gore burst: gushing blood fountain + flying flesh, brain chunks & bones!
function spawnGoreExplosion(x, z, isBoss = false) {
  const isGreen = bloodMode === 'green';
  const bloodBright = isGreen ? 0x4ade80 : 0xef4444;
  const bloodDark = isGreen ? 0x15803d : 0x7f1d1d;

  // High-pressure gushing blood spray droplets
  spawnParticles3D(x, 1.4, z, bloodBright, isMobile ? (isBoss ? 18 : 9) : (isBoss ? 36 : 18), isBoss ? 15 : 11, 0.55, isBoss ? 1.45 : 1.05);
  spawnParticles3D(x, 1.1, z, bloodDark, isMobile ? (isBoss ? 12 : 6) : (isBoss ? 24 : 12), isBoss ? 11 : 8, 0.6, isBoss ? 1.3 : 0.95);
  spawnShockwaveRing(x, z, isBoss ? 5.2 : 2.5, bloodBright, 0.26);

  // Flying 3D gibs: meat chunks, pink brain chunks & bone shards that bounce and stay on the asphalt!
  const gibCount = isMobile ? (isBoss ? 9 : 4) : (isBoss ? 18 : 8);
  for (let i = 0; i < gibCount; i++) {
    const kind = i % 4; // 0,1 = flesh, 2 = brain chunk, 3 = bone/limb shard
    const geo = kind === 2 ? brainChunkGeo : kind === 3 ? boneGibGeo : gibChunkGeo;
    const mat = isGreen
      ? (kind === 2 ? matGibBrainAlien : kind === 3 ? matGibBone : matGibAlien)
      : (kind === 2 ? matGibBrain : kind === 3 ? matGibBone : matGibFleshRed);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x + (Math.random() - 0.5) * 0.8, 1.0 + Math.random() * 1.2, z + (Math.random() - 0.5) * 0.8);
    const sc = (isBoss ? 1.55 : 0.95) * (0.7 + Math.random() * 0.75);
    mesh.scale.setScalar(sc);
    mesh.castShadow = !isMobile;
    corpseGroup.add(mesh);

    const a = Math.random() * Math.PI * 2;
    const spd = (isBoss ? 13 : 8.5) * (0.4 + Math.random() * 0.9);
    state.gibs.push({
      mesh,
      vx: Math.cos(a) * spd,
      vy: 5.2 + Math.random() * (isBoss ? 8.5 : 5.8),
      vz: Math.sin(a) * spd,
      rx: (Math.random() - 0.5) * 14,
      ry: (Math.random() - 0.5) * 14,
      bounces: 0,
      settled: false
    });
  }
  // Keep settled gib count bounded for rock-solid 60 FPS!
  while (state.gibs.length > MAX_GIBS) {
    const old = state.gibs.shift();
    corpseGroup.remove(old.mesh);
  }
}

function spawnFloatingText(wx, wy, wz, text, kind = 'dmg') {
  if (!state || state.floatingTexts.length > 36) return;
  const el = document.createElement('div');
  el.className = 'flt-txt ' + kind;
  el.textContent = text;
  floatingLayer.appendChild(el);
  state.floatingTexts.push({ el, x: wx + (Math.random() - 0.5) * 0.8, y: wy, z: wz + (Math.random() - 0.5) * 0.8, life: 0.72, maxLife: 0.72 });
}

function spawnParticles3D(x, y, z, colorHex, count, speed, life = 0.45, scale = 1) {
  const mat = new THREE.MeshBasicMaterial({ color: colorHex });
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(partGeo, mat);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(scale * (0.6 + Math.random() * 0.8));
    fxGroup.add(mesh);
    const a = Math.random() * Math.PI * 2;
    const sp = speed * (0.3 + Math.random() * 0.85);
    state.particles.push({
      mesh, vx: Math.cos(a) * sp, vy: 2.2 + Math.random() * speed * 0.65, vz: Math.sin(a) * sp,
      life: life * (0.6 + Math.random() * 0.6), maxLife: life
    });
  }
}

function spawnShockwaveRing(x, z, maxRadius, colorHex, duration = 0.38) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 1.0, 28),
    new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.32, z);
  fxGroup.add(mesh);
  state.rings.push({ mesh, life: duration, maxLife: duration, maxRadius });
}

function spawnLightningArc(x1, z1, x2, z2, colorHex = 0x38bdf8) {
  const pts = [new THREE.Vector3(x1, 1.2, z1)];
  const steps = 4;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    pts.push(new THREE.Vector3(
      x1 + (x2 - x1) * t + (Math.random() - 0.5) * 0.9,
      1.15 + (Math.random() - 0.5) * 0.4,
      z1 + (z2 - z1) * t + (Math.random() - 0.5) * 0.9
    ));
  }
  pts.push(new THREE.Vector3(x2, 1.2, z2));
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: colorHex }));
  fxGroup.add(line);
  state.lightningBolts.push({ line, life: 0.14 });
}

function triggerExplosion(x, z, radius, damage, fromPlayer = true) {
  SFX.playExplosion();
  state.shake = Math.max(state.shake, Math.min(1.9, radius * 0.14));
  world.paintScorch(x, z, radius);
  spawnShockwaveRing(x, z, radius * 1.05, 0xff7b00, 0.42);

  explosionLight.position.set(x, 3.5, z);
  explosionLight.intensity = 150;
  state.explosionLightTimer = 0.32;

  spawnParticles3D(x, 1.0, z, 0xff7b00, 20, 12, 0.55, 1.8);
  spawnParticles3D(x, 1.2, z, 0xffd54f, 12, 9, 0.35, 1.2);
  spawnParticles3D(x, 1.5, z, 0x3f3f46, 10, 6, 0.72, 2.2);

  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    const d = Math.hypot(e.x - x, e.z - z);
    if (d <= radius + e.r) {
      const falloff = 1 - Math.max(0, d - e.r) / (radius * 1.15);
      const ang = Math.atan2(e.z - z, e.x - x);
      e.vx += Math.cos(ang) * 18 * falloff;
      e.vz += Math.sin(ang) * 18 * falloff;
      damageEnemy(e, damage * Math.max(0.32, falloff), 'explosive');
    }
  }

  for (const c of world.crates) {
    if (c.mesh.visible && Math.hypot(c.x - x, c.z - z) <= radius + c.r) damageCrate(c, damage);
  }
  for (const b of world.barrels) {
    if (!b.exploded && Math.hypot(b.x - x, b.z - z) <= radius + b.r) {
      b.exploded = true; b.mesh.visible = false;
      setTimeout(() => { if (state && running) triggerExplosion(b.x, b.z, 11.5, 240, true); }, 80);
    }
  }

  const pd = Math.hypot(state.player.x - x, state.player.z - z);
  if (pd <= radius + state.player.r) {
    const mult = fromPlayer ? 0.16 : 0.6;
    damagePlayer(damage * mult * (1 - pd / (radius + 2)));
  }
}

// --- Hero Heavy MELEE [SPACE] & Ultimate SUPER [X / Right-Click] ---
function triggerMelee() {
  if (!state || paused || !running) return;
  const p = state.player;
  if (p.meleeCd > 0) return;

  const m = p.hero.melee;
  p.meleeCd = m.cooldown * p.mods.meleeCdMult;
  SFX.playMelee();
  state.shake = Math.max(state.shake, 0.55);

  const dmg = m.damage * p.mods.dmgMult * p.mods.meleeDmgMult;
  const effRange = m.range * 1.45;
  const fxX = p.x + Math.sin(p.angle) * (m.kind === 'slam' ? 0 : 2.5);
  const fxZ = p.z + Math.cos(p.angle) * (m.kind === 'slam' ? 0 : 2.5);

  if (m.kind === 'dash_slash') {
    // Aistė lunges forward slicing through enemies!
    const dashSteps = 6;
    for (let s = 0; s < dashSteps; s++) {
      p.x += Math.sin(p.angle) * 0.85;
      p.z += Math.cos(p.angle) * 0.85;
      world.resolveBuildingCollisions(p, p.r);
    }
    spawnShockwaveRing(p.x, p.z, effRange * 0.95, m.color, 0.34);
    spawnParticles3D(p.x, 1.8, p.z, m.color, 20, 12, 0.38, 1.3);
  } else if (m.kind === 'slam') {
    spawnShockwaveRing(p.x, p.z, effRange, m.color, 0.42);
    spawnParticles3D(p.x, 1.2, p.z, m.color, 26, 13, 0.45, 1.5);
  } else {
    spawnShockwaveRing(fxX, fxZ, effRange * 0.9, m.color, 0.32);
    spawnParticles3D(fxX, 1.8, fxZ, m.color, 18, 11, 0.35, 1.25);
  }

  let hits = 0;
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    const dx = e.x - p.x;
    const dz = e.z - p.z;
    const dist = Math.hypot(dx, dz);
    if (dist <= effRange + e.r) {
      let inArc = true;
      if (m.arcDeg < 350) {
        const angToEnemy = Math.atan2(dx, dz);
        let diff = Math.abs(angToEnemy - p.angle);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        inArc = diff <= ((m.arcDeg * Math.PI) / 180) * 0.55;
      }
      if (inArc) {
        hits += 1;
        const pushAng = Math.atan2(dx, dz);
        e.vx += Math.sin(pushAng) * m.knockback;
        e.vz += Math.cos(pushAng) * m.knockback;
        damageEnemy(e, dmg, 'energy');
      }
    }
  }
  if (hits >= 3) toast(`${m.name.toUpperCase()}! (${hits} smūgiai!)`, 'info');
}

function triggerSuper() {
  if (!state || paused || !running) return;
  const p = state.player;
  if (p.superCd > 0) return;

  const sup = p.hero.super;
  p.superCd = sup.cooldown * p.mods.superCdMult;
  p.superActiveTimer = sup.duration;
  SFX.playSuper();
  state.shake = Math.max(state.shake, 0.9);
  toast(`🔥 SUPER: ${sup.name.toUpperCase()}!`, 'danger');

  if (sup.kind === 'airstrike') {
    // Viktoras: 9 orbital missiles strike around cursor/target zone over 2.4s
    const tx = mouse.worldX || p.x;
    const tz = mouse.worldZ || p.z;
    spawnShockwaveRing(tx, tz, 13, 0xef4444, 0.9);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + Math.random() * 0.4;
      const rad = i === 0 ? 0 : 3.5 + Math.random() * 8.5;
      state.airstrikeQueue.push({
        delay: 0.25 + i * 0.24,
        x: tx + Math.cos(a) * rad,
        z: tz + Math.sin(a) * rad,
        damage: 340 * p.mods.dmgMult * p.mods.superDmgMult
      });
    }
  } else if (sup.kind === 'overdrive') {
    // Gediminas: Impenetrable Shield + Hyperfire
    p.mesh.userData.superDome.visible = true;
    p.armor = Math.min(p.maxArmor, p.armor + 60);
    spawnShockwaveRing(p.x, p.z, 7, 0x22d3ee, 0.55);
  } else if (sup.kind === 'emp_storm') {
    // Aistė: Expanding EMP lightning dome for 7 seconds
    p.mesh.userData.superDome.visible = true;
    p.empTickTimer = 0;
    spawnShockwaveRing(p.x, p.z, 10, 0xc084fc, 0.65);
  }
}

// --- Turret Deployment (from Boss Legendary Upgrade!) ---
function deployTurretAtPlayer() {
  const p = state.player;
  const tx = p.x + Math.sin(p.angle) * 2.2;
  const tz = p.z + Math.cos(p.angle) * 2.2;
  const safe = world.findSafeOpenPoint(tx, tz, 1.2);
  const mesh = createTurretMesh();
  mesh.position.set(safe.x, 0, safe.z);
  entityGroup.add(mesh);
  state.turrets.push({
    x: safe.x, z: safe.z,
    range: 28,
    damage: 34 * p.mods.dmgMult,
    fireRateRpm: 460,
    fireCd: 0,
    mesh
  });
  spawnShockwaveRing(safe.x, safe.z, 3.8, 0x38bdf8, 0.45);
  SFX.playShopBuy();
  toast(`🗼 GATLING BOKŠTELIS PASTATYTAS! (Iš viso: ${state.turrets.length})`, 'info');
}

// --- Roguelike Level-Up & Boss Legendary Draft Modals ---
function queueDraft(kind, titleText, subText) {
  draftQueue.push({ kind, titleText, subText });
  if (!draftDialog.open) openNextDraft();
}

function openNextDraft() {
  if (draftQueue.length === 0 || !running) {
    paused = false;
    syncMobileControlsVisibility();
    return;
  }
  const job = draftQueue.shift();
  paused = true;
  mouse.down = false;
  touchState.moveId = null; touchState.moveX = 0; touchState.moveZ = 0;
  touchState.aimId = null; touchState.aimX = 0; touchState.aimZ = 0; touchState.firing = false;
  if (joyMoveKnob) joyMoveKnob.style.transform = 'translate3d(0,0,0)';
  if (joyAimKnob) joyAimKnob.style.transform = 'translate3d(0,0,0)';
  syncMobileControlsVisibility();

  const isLeg = job.kind === 'legendary';
  draftDialog.classList.toggle('legendary-mode', isLeg);
  draftTitle.textContent = job.titleText;
  draftSub.textContent = job.subText;
  draftCards.innerHTML = '';

  const pool = isLeg ? [...GAME_DATA.legendaryUpgrades] : [...GAME_DATA.levelUpgrades];
  // Shuffle & take 3 unique cards
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picks = pool.slice(0, 3);

  picks.forEach((card, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `draft-card ${isLeg ? 'legendary' : (card.rarity || 'common')}`;
    btn.dataset.choiceIndex = String(idx);
    btn.innerHTML = `
      <span class="draft-key">[${idx + 1}]</span>
      <div class="draft-icon">${card.icon}</div>
      <div class="draft-tag">${isLeg ? card.tag : (card.rarity || 'common').toUpperCase()}</div>
      <h3>${card.name}</h3>
      <p>${card.desc}</p>
    `;
    btn.onclick = () => selectDraftCard(isLeg, card);
    draftCards.appendChild(btn);
  });

  draftDialog.showModal();
}

function unlockLegendaryWeapon(weaponId, ammoType, bonusAmmo) {
  const p = state.player;
  const w = getWeaponDef(weaponId);
  if (!w) return;
  p.ownedWeapons[weaponId] = true;
  p.slotWeapons[w.slot] = weaponId;
  p.magAmmo[weaponId] = w.magSize;
  if (ammoType !== 'infinite') p.reserveAmmo[ammoType] += bonusAmmo;
  switchSlot(w.slot);
}

function selectDraftCard(isLeg, card) {
  const p = state.player;
  if (isLeg) {
    SFX.playLegendary();
    if (card.id === 'leg_turret') {
      deployTurretAtPlayer();
      p.turretCharges += 1;
    } else if (card.id === 'leg_minigun') {
      unlockLegendaryWeapon('volcano_minigun', 'rifle', 400);
      p.mods.dmgMult += 0.25;
    } else if (card.id === 'leg_rpg') {
      unlockLegendaryWeapon('rocket_volcano_tf5', 'rockets', 24);
    } else if (card.id === 'leg_magma') {
      unlockLegendaryWeapon('magma_minigun', 'energy', 260);
    } else if (card.id === 'leg_ion') {
      unlockLegendaryWeapon('g5000_ion_cannon', 'energy', 160);
    } else if (card.id === 'leg_drone') {
      if (p.drone) {
        p.drone.damage = Math.round(p.drone.damage * 1.85);
        p.drone.fireRateRpm = Math.round(p.drone.fireRateRpm * 1.25);
        toast('🛸 PLAZMOS DRONAS PATOBULINTAS!', 'info');
      } else {
        const mesh = createDroneMesh('#00e5ff');
        entityGroup.add(mesh);
        p.drone = { name: 'M-50', damage: 45, fireRateRpm: 440, range: 28, color: '#00e5ff', x: p.x + 2, z: p.z, orbitAngle: 0, fireCd: 0, mesh };
        toast('🛸 PLAZMOS DRONAS M-50 AKTYVUOTAS!', 'info');
      }
    } else if (card.id === 'leg_lightning') {
      p.mods.chainLightning = true;
    } else if (card.id === 'leg_explosive_kills') {
      p.mods.explosiveKills = true;
    }
    toast(`🏆 LEGENDARY: ${card.name}!`, 'info');
  } else {
    SFX.playShopBuy();
    card.apply(p);
    toast(`⬆️ ${card.name}!`, 'info');
  }

  draftDialog.close();
  renderWeaponSlots();
  updateHud();
  openNextDraft();
}

// --- Damage, XP, Level 10 Boss Trigger & Coins ---
function getPlayerSpeed() {
  return state.player.hero.baseSpeed * state.player.mods.speedMult;
}

function damagePlayer(amount) {
  if (amount <= 0) return;
  const p = state.player;
  // Gediminas Fortress Overdrive grants invulnerable shield!
  if (p.superActiveTimer > 0 && p.hero.super.kind === 'overdrive') return;

  let rem = amount;
  if (p.armor > 0) {
    const abs = Math.min(p.armor, rem * p.armorAbsorption);
    p.armor = Math.max(0, p.armor - abs);
    rem -= abs;
  }
  p.hp -= rem;
  p.hurtFlash = 0.25;
  SFX.playPlayerHurt();
  state.shake = Math.max(state.shake, 0.5);

  if (p.hp <= 0) {
    p.hp = 0;
    endGame();
  }
}

function grantXp(amount) {
  const p = state.player;
  p.xp += Math.round(amount);
  while (p.xp >= p.nextXp) {
    p.xp -= p.nextXp;
    p.level += 1;
    p.maxHp += 8;
    p.hp = Math.min(p.maxHp, p.hp + 15);
    p.nextXp = Math.floor(155 * Math.pow(p.level, 1.3));
    SFX.playLevelUp();

    queueDraft(
      'level',
      `LYGIS ${p.level} — PASIRINK PATOBULINIMĄ`,
      'Pasirink 1 iš 3 Roguelike patobulinimų (spausk pelę arba 1 / 2 / 3)'
    );

    // Every 10 levels (Level 10, 20, 30...) spawns a MEGA-BOSS!
    if (p.level % 10 === 0) {
      spawnBoss(`LYGIO ${p.level} MEGA-BOSAS`);
    }
  }
}

function addPersistentCoins(amount) {
  const gained = Math.max(1, Math.round(amount * state.player.mods.coinMult));
  state.runCoins += gained;
  meta.coins += gained;
  saveMetaProgress(meta);
}

function spawnPickup(x, z, kind, amount) {
  let mesh;
  if (kind === 'coin') {
    mesh = new THREE.Mesh(
      coinGeo,
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.2 })
    );
    mesh.rotation.x = Math.PI / 2;
  } else {
    const col = kind === 'medkit' ? 0xef4444 : 0x38bdf8;
    mesh = new THREE.Mesh(
      pickupGeo,
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.45, roughness: 0.4 })
    );
  }
  mesh.position.set(x, 0.5, z);
  entityGroup.add(mesh);
  state.pickups.push({ x, z, kind, amount, life: 42, mesh });
}

function damageCrate(c, dmg) {
  c.hp -= dmg;
  spawnParticles3D(c.x, 0.7, c.z, 0xa16207, 6, 5, 0.35, 0.8);
  if (c.hp <= 0) {
    c.mesh.visible = false;
    spawnParticles3D(c.x, 0.8, c.z, 0xca8a04, 12, 8, 0.45, 1.1);
    spawnPickup(c.x, c.z, 'coin', 28);
    const extra = Math.random() < 0.45 ? 'medkit' : Math.random() < 0.75 ? 'ammo_rifle' : 'ammo_shells';
    spawnPickup(c.x + 1.0, c.z - 0.6, extra, 1);
  }
}

// --- Zombies & Escalating Darkness Boss Spawning ---
function pickTierForDarkness(d) {
  const r = Math.random();
  if (d < 0.2) return r < 0.85 ? 'green' : 'yellow';
  if (d < 0.45) return r < 0.5 ? 'green' : r < 0.9 ? 'yellow' : 'red';
  if (d < 0.75) return r < 0.22 ? 'green' : r < 0.6 ? 'yellow' : r < 0.92 ? 'red' : 'blue';
  return r < 0.1 ? 'green' : r < 0.35 ? 'yellow' : r < 0.74 ? 'red' : 'blue';
}

function pickArchetypeForWave(w) {
  const r = Math.random();
  if (w === 1) return r < 0.74 ? 'infected_runner' : 'feral_brute';
  if (w === 2) return r < 0.48 ? 'infected_runner' : r < 0.78 ? 'feral_brute' : 'toxic_spitter';
  if (w === 3) return r < 0.34 ? 'infected_runner' : r < 0.56 ? 'feral_brute' : r < 0.8 ? 'toxic_spitter' : 'armed_infected';
  return r < 0.26 ? 'infected_runner' : r < 0.46 ? 'feral_brute' : r < 0.68 ? 'toxic_spitter' : r < 0.86 ? 'armed_infected' : 'juggernaut_tank';
}

function spawnEnemy(archId, tierId, isBoss = false, customBossTitle = '') {
  const arch = GAME_DATA.monsters[archId];
  const tier = GAME_DATA.colorTiers[tierId];
  const p = state.player;
  const darkness = getDarknessLevel();

  // Spawn aggressively from multiple directions 19–39m away so huge hordes constantly pressure the hero!
  let pt = { x: p.x + 26, z: p.z };
  for (let tries = 0; tries < 24; tries++) {
    const a = Math.random() * Math.PI * 2;
    const dist = 19 + Math.random() * 20;
    const tx = clamp(p.x + Math.cos(a) * dist, -380, 380);
    const tz = clamp(p.z + Math.sin(a) * dist, -380, 380);
    if (!world.isInsideAnyBuilding(tx, tz, arch.radius + 1.0)) { pt = { x: tx, z: tz }; break; }
  }

  const mesh = createZombieMesh(arch, tier, isBoss);
  mesh.position.set(pt.x, 0, pt.z);
  entityGroup.add(mesh);

  // Darker sky = tougher bosses & elites!
  const waveScale = 1 + (state.wave - 1) * 0.16;
  const bossDarknessMult = isBoss ? (3.8 + darkness * 3.8) : 1.0;
  const hp = Math.round(arch.baseHp * tier.hpMult * waveScale * bossDarknessMult);

  state.enemies.push({
    id: archId,
    name: isBoss ? (customBossTitle || `NAKTIES BOSAS: ${arch.name.toUpperCase()}`) : `${tier.label} ${arch.name}`,
    role: arch.role,
    tier,
    isBoss,
    x: pt.x, z: pt.z, vx: 0, vz: 0,
    r: arch.radius * (isBoss ? 1.5 : 1),
    hp, maxHp: hp,
    speed: arch.baseSpeed * 1.12 * tier.speedMult * (isBoss ? (0.98 + darkness * 0.24) : 1),
    damage: arch.baseDamage * tier.dmgMult * (isBoss ? (1.35 + darkness * 0.65) : 1),
    armor: Math.min(0.75, tier.armor + (arch.armorBonus || 0)),
    attackRange: arch.attackRange,
    attackCd: Math.max(0.75, arch.attackCd * (isBoss ? (1 - darkness * 0.25) : 1)),
    atkTimer: 0.7,
    preferredRange: arch.preferredRange || 0,
    xp: Math.round(arch.baseXp * tier.xpMult * (isBoss ? 6 : 1)),
    coins: Math.round(arch.baseCoins * tier.coinMult * (isBoss ? 8 : 1)),
    angle: 0, walkPhase: Math.random() * 10, zigPhase: Math.random() * 10,
    burnTimer: 0, burnDps: 0, slowTimer: 0, hitFlash: 0,
    mesh
  });
}

function spawnBoss(customTitle = '') {
  const d = getDarknessLevel();
  const bossTier = d < 0.35 ? 'yellow' : d < 0.72 ? 'red' : 'blue';
  const phaseName = d < 0.35 ? 'DIENOS' : d < 0.72 ? 'SUTEMŲ' : 'NAKTIES';
  const title = customTitle || `${phaseName} BOSAS — ŽIRMŪNŲ MILŽINAS`;
  spawnEnemy('juggernaut_tank', bossTier, true, title);
  SFX.playBossAlert();
  toast(`☠️ ${title} PASIRODĖ!`, 'danger');
}

function leaveCorpse(e) {
  world.paintBlood(e.x, e.z, bloodMode, e.isBoss ? 14 : 7, e.isBoss ? 1.45 : 0.78);
  spawnGoreExplosion(e.x, e.z, e.isBoss);
  // Enemy literally explodes into gibs & blood (leaving messy mangled remains + brain/flesh chunks!)
  entityGroup.remove(e.mesh);
  if (e.isBoss || Math.random() < 0.35) {
    // Keep mangled partial torso on asphalt for 35% of kills + bosses, while 65% burst completely into gibs!
    e.mesh.rotation.x = -Math.PI / 2;
    e.mesh.position.y = 0.22;
    e.mesh.scale.multiplyScalar(0.78);
    e.mesh.userData.skinMat.color.setHex(bloodMode === 'green' ? 0x166534 : 0x7f1d1d);
    e.mesh.userData.clothMat.color.multiplyScalar(0.45);
    corpseGroup.add(e.mesh);
    state.corpses.push(e.mesh);
    if (state.corpses.length > MAX_CORPSES) corpseGroup.remove(state.corpses.shift());
  }
}

function damageEnemy(e, rawDamage, damageType) {
  if (e.hp <= 0) return;
  let armor = e.armor;
  if (e.id === 'juggernaut_tank' && e.hp < e.maxHp * 0.5) {
    armor *= 0.35;
    if (e.mesh.userData.armorPlates) e.mesh.userData.armorPlates.visible = false;
  }
  if (damageType === 'energy') armor *= 0.35;
  if (damageType === 'explosive' || damageType === 'magma') armor *= 0.5;

  const finalDmg = Math.max(1, rawDamage * (1 - armor));
  e.hp -= finalDmg;
  e.hitFlash = 0.08;
  SFX.playHit();
  world.paintBlood(e.x, e.z, bloodMode, 2, 0.36);
  const isBig = finalDmg >= 75 || damageType === 'explosive';
  spawnFloatingText(e.x, 2.6, e.z, isBig ? `${Math.round(finalDmg)}!` : `${Math.round(finalDmg)}`, isBig ? 'crit' : 'dmg');

  if (e.hp <= 0) {
    const idx = state.enemies.indexOf(e);
    if (idx !== -1) state.enemies.splice(idx, 1);
    state.kills += 1;
    SFX.playKill();
    leaveCorpse(e);
    state.shake = Math.max(state.shake, e.isBoss ? 1.1 : 0.12);

    if (state.player.mods.lifeOnKill > 0) {
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + state.player.mods.lifeOnKill);
    }

    // Legendary Explosive Kills passive!
    if (state.player.mods.explosiveKills && damageType !== 'chain_blast') {
      spawnShockwaveRing(e.x, e.z, 4.6, 0xff6d00, 0.3);
      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const oe = state.enemies[j];
        if (Math.hypot(oe.x - e.x, oe.z - e.z) <= 4.6 + oe.r) {
          damageEnemy(oe, 55 * state.player.mods.dmgMult, 'chain_blast');
        }
      }
    }

    // Drop Gold Coins!
    const coinCount = e.isBoss ? 6 : (Math.random() < 0.85 ? 1 : 0);
    for (let c = 0; c < coinCount; c++) {
      spawnPickup(e.x + (Math.random() - 0.5) * 1.8, e.z + (Math.random() - 0.5) * 1.8, 'coin', Math.ceil(e.coins / Math.max(1, coinCount)));
    }
    if (Math.random() < 0.14 || e.isBoss) {
      const kinds = ['ammo_shells', 'ammo_rifle', 'ammo_energy', 'medkit'];
      spawnPickup(e.x + 0.9, e.z + 0.7, kinds[Math.floor(Math.random() * kinds.length)], 1);
    }

    grantXp(e.xp);

    // Boss defeated -> Trigger GOLDEN LEGENDARY UPGRADE DRAFT!
    if (e.isBoss) {
      state.bossesKilled += 1;
      SFX.playLegendary();
      queueDraft(
        'legendary',
        '🏆 BOSAS NUGALĖTAS — LEGENDARY PATOBULINIMAS!',
        'Pasirink 1 iš 3 legendinių galių: naujas ginklas, bokštelis (Turret) arba dronas!'
      );
    }
  }
}

// --- Weapons & Chain Lightning ---
function getActiveWeapon() {
  const id = state.player.slotWeapons[state.player.activeSlot];
  return id ? getWeaponDef(id) : null;
}

function switchSlot(slot) {
  if (!state || !state.player.slotWeapons[slot]) return;
  if (state.player.activeSlot !== slot) {
    state.player.activeSlot = slot;
    state.player.reloadTimer = 0;
    const w = getActiveWeapon();
    if (w) {
      const gun = state.player.mesh.userData.gun;
      gun.scale.set(w.category === 'minigun' ? 1.8 : 1, w.category === 'rocket_launcher' ? 1.6 : 1, w.category === 'pistol' ? 0.6 : 1.15);
    }
    renderWeaponSlots();
  }
}

function startReload() {
  const p = state.player;
  const w = getActiveWeapon();
  if (!w || p.reloadTimer > 0) return;
  if (p.magAmmo[w.id] >= w.magSize) return;
  if (!w.infiniteAmmo && p.reserveAmmo[w.ammoType] <= 0) return;
  p.reloadTimer = w.reloadSec * p.mods.reloadMult;
  SFX.playReload();
}

function triggerChainLightningFrom(originX, originZ, firstTarget) {
  let curX = originX, curZ = originZ;
  const hit = new Set([firstTarget]);
  SFX.playLightning();
  for (let jump = 0; jump < 4; jump++) {
    let best = null, bestD = 12;
    for (const e of state.enemies) {
      if (hit.has(e) || e.hp <= 0) continue;
      const d = Math.hypot(e.x - curX, e.z - curZ);
      if (d < bestD) { bestD = d; best = e; }
    }
    if (!best) break;
    hit.add(best);
    spawnLightningArc(curX, curZ, best.x, best.z, 0x38bdf8);
    curX = best.x; curZ = best.z;
    damageEnemy(best, 52 * state.player.mods.dmgMult, 'energy');
  }
}

function fireActiveWeapon() {
  const p = state.player;
  const w = getActiveWeapon();
  if (!w || p.fireCd > 0 || p.reloadTimer > 0) return;

  const isOverdrive = p.superActiveTimer > 0 && p.hero.super.kind === 'overdrive';

  if (!isOverdrive && p.magAmmo[w.id] <= 0) {
    if (w.infiniteAmmo || p.reserveAmmo[w.ammoType] > 0) startReload();
    else {
      SFX.playEmpty();
      p.fireCd = 0.25;
      toast('Nėra šovinių! Perjunk ginklą [1-5]', 'danger');
    }
    return;
  }

  if (!isOverdrive) p.magAmmo[w.id] -= 1;
  const rpmMult = p.mods.fireRateMult * (isOverdrive ? 2.1 : 1.0);
  p.fireCd = 60 / (w.fireRateRpm * rpmMult);
  p.muzzleFlash = 0.065;
  p.mods.shotsFired += 1;
  muzzleLight.color.set(w.color);
  muzzleLight.distance = w.muzzleLightRadius;
  muzzleLight.intensity = 70;
  SFX.playWeapon(w.sfxProfile);

  const tipX = p.x + Math.sin(p.angle) * 2.3;
  const tipZ = p.z + Math.cos(p.angle) * 2.3;
  state.shake = Math.max(state.shake, w.category === 'shotgun' ? 0.38 : w.category === 'rocket_launcher' ? 0.6 : w.category === 'minigun' ? 0.16 : 0.08);

  const totalPellets = w.pellets + p.mods.bonusPellets;
  const bMat = new THREE.MeshBasicMaterial({ color: w.color });
  const doLightning = p.mods.chainLightning && (p.mods.shotsFired % 3 === 0);

  for (let i = 0; i < totalPellets; i++) {
    const extraSpread = p.mods.bonusPellets > 0 ? 4.5 : 0;
    const spreadRad = ((w.spreadDeg + extraSpread) * Math.PI) / 180;
    const a = p.angle + (Math.random() - 0.5) * spreadRad;
    const isCrit = Math.random() < p.mods.critChance;
    const dmg = w.damage * p.mods.dmgMult * (isOverdrive ? 1.6 : 1) * (isCrit ? p.mods.critMult : 1);
    const life = w.category === 'flame' ? 0.42 : w.category === 'shotgun' ? 0.46 : 1.15;

    const mesh = new THREE.Mesh(
      w.category === 'plasma' || w.category === 'flame' || w.category === 'magma' ? orbGeo : bulletGeo,
      bMat
    );
    mesh.position.set(tipX, 2.05, tipZ);
    mesh.rotation.y = a;
    if (w.category === 'flame') mesh.scale.setScalar(1.3);
    if (w.category === 'rocket_launcher') mesh.scale.set(1.8, 1.8, 1.4);
    fxGroup.add(mesh);

    state.bullets.push({
      x: tipX, z: tipZ, vx: Math.sin(a) * w.projectileSpeed, vz: Math.cos(a) * w.projectileSpeed, angle: a,
      damage: dmg, damageType: w.damageType, category: w.category,
      pierceLeft: w.pierceCount + p.mods.bonusPierce,
      splashRadius: w.splashRadius, knockback: w.knockback, color: w.color,
      life, maxLife: life, hitSet: new Set(), mesh, lightning: doLightning && i === 0
    });
  }

  if (!isOverdrive && p.magAmmo[w.id] === 0 && (w.infiniteAmmo || p.reserveAmmo[w.ammoType] > 0)) startReload();
}

// --- Main Update Loop ---
function update(dt) {
  if (!running || paused || !state || !world) return;
  const p = state.player;
  state.time += dt;

  // Dynamic Day → Sunset → Twilight → Night progression
  const darkness = getDarknessLevel();
  const nightLampBlend = updateEnvironmentAtmosphere(darkness);

  // Cooldowns & Active Supers
  if (p.meleeCd > 0) p.meleeCd = Math.max(0, p.meleeCd - dt);
  if (p.superCd > 0) p.superCd = Math.max(0, p.superCd - dt);

  if (p.superActiveTimer > 0) {
    p.superActiveTimer -= dt;
    if (p.hero.super.kind === 'emp_storm') {
      p.mesh.userData.superDome.rotation.y += dt * 2.5;
      p.empTickTimer -= dt;
      if (p.empTickTimer <= 0) {
        p.empTickTimer = 0.28;
        let struck = 0;
        for (let i = state.enemies.length - 1; i >= 0 && struck < 5; i--) {
          const e = state.enemies[i];
          if (Math.hypot(e.x - p.x, e.z - p.z) <= 11.5) {
            struck++;
            e.slowTimer = 1.6;
            spawnLightningArc(p.x, p.z, e.x, e.z, 0xc084fc);
            damageEnemy(e, 48 * p.mods.dmgMult * p.mods.superDmgMult, 'energy');
          }
        }
        if (struck > 0) SFX.playLightning();
      }
    }
    if (p.superActiveTimer <= 0) {
      p.mesh.userData.superDome.visible = false;
    }
  }

  // Process Viktoras Orbital Airstrike missiles
  for (let i = state.airstrikeQueue.length - 1; i >= 0; i--) {
    const m = state.airstrikeQueue[i];
    m.delay -= dt;
    if (m.delay <= 0) {
      triggerExplosion(m.x, m.z, 9.5, m.damage, true);
      state.airstrikeQueue.splice(i, 1);
    }
  }

  // Camera Yaw rotation with E / C
  if (keys['KeyE']) camYaw -= dt * 1.45;
  if (keys['KeyC']) camYaw += (0 - camYaw) * Math.min(1, dt * 8);

  // WASD + Mobile Left Virtual Joystick movement
  let inX = 0, inZ = 0;
  if (keys['KeyW'] || keys['ArrowUp']) inZ -= 1;
  if (keys['KeyS'] || keys['ArrowDown']) inZ += 1;
  if (keys['KeyA'] || keys['ArrowLeft']) inX -= 1;
  if (keys['KeyD'] || keys['ArrowRight']) inX += 1;
  if (Math.hypot(touchState.moveX, touchState.moveZ) > 0.08) {
    inX += touchState.moveX;
    inZ += touchState.moveZ;
  }

  const moveMag = Math.hypot(inX, inZ);
  if (moveMag > 0.01) {
    const clampMag = Math.min(1, moveMag);
    inX = (inX / moveMag) * clampMag;
    inZ = (inZ / moveMag) * clampMag;
    const cosY = Math.cos(camYaw), sinY = Math.sin(camYaw);
    const spd = getPlayerSpeed();
    p.x += (inX * cosY + inZ * sinY) * spd * dt;
    p.z += (-inX * sinY + inZ * cosY) * spd * dt;
    p.walkPhase += dt * (11 + clampMag * 4);
  }

  world.resolveBuildingCollisions(p, p.r);
  for (const car of world.parkedCars) {
    const dx = p.x - car.x, dz = p.z - car.z;
    const d = Math.hypot(dx, dz) || 0.001;
    if (d < p.r + car.r) { p.x += (dx / d) * (p.r + car.r - d); p.z += (dz / d) * (p.r + car.r - d); }
  }
  p.x = clamp(p.x, -400, 400);
  p.z = clamp(p.z, -400, 400);

  // Aiming: Mobile Twin-Stick + Smart Aim-Assist OR Desktop Mouse Raycast
  let autoAimFiring = false;
  const aimMag = Math.hypot(touchState.aimX, touchState.aimZ);
  if (mobileControlsActive && touchState.aimId !== null && aimMag > 0.14) {
    const cosY = Math.cos(camYaw), sinY = Math.sin(camYaw);
    const wx = touchState.aimX * cosY + touchState.aimZ * sinY;
    const wz = -touchState.aimX * sinY + touchState.aimZ * cosY;
    let targetAng = Math.atan2(wx, wz);

    // Subtle aim-assist within ±22° cone for crisp phone shooting
    let bestE = null, bestScore = Infinity;
    for (const e of state.enemies) {
      const dist = Math.hypot(e.x - p.x, e.z - p.z);
      if (dist > 34) continue;
      const ea = Math.atan2(e.x - p.x, e.z - p.z);
      let diff = ea - targetAng;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) < 0.38 && dist < bestScore) { bestScore = dist; bestE = e; }
    }
    if (bestE) targetAng = Math.atan2(bestE.x - p.x, bestE.z - p.z);

    p.angle = targetAng;
    mouse.worldX = p.x + Math.sin(p.angle) * 14;
    mouse.worldZ = p.z + Math.cos(p.angle) * 14;
  } else if (mobileControlsActive && touchState.autoAim) {
    let nearest = null, bestD = 26;
    for (const e of state.enemies) {
      const d = Math.hypot(e.x - p.x, e.z - p.z);
      if (d < bestD) { bestD = d; nearest = e; }
    }
    if (nearest) {
      p.angle = Math.atan2(nearest.x - p.x, nearest.z - p.z);
      mouse.worldX = nearest.x;
      mouse.worldZ = nearest.z;
      autoAimFiring = true;
    } else if (moveMag > 0.1) {
      const cosY = Math.cos(camYaw), sinY = Math.sin(camYaw);
      p.angle = Math.atan2(inX * cosY + inZ * sinY, -inX * sinY + inZ * cosY);
      mouse.worldX = p.x + Math.sin(p.angle) * 12;
      mouse.worldZ = p.z + Math.cos(p.angle) * 12;
    }
  } else if (!mobileControlsActive) {
    raycaster.setFromCamera(new THREE.Vector2(mouse.ndcX, mouse.ndcY), camera);
    if (raycaster.ray.intersectPlane(groundPlaneMath, rayHit)) {
      mouse.worldX = rayHit.x; mouse.worldZ = rayHit.z;
    }
    p.angle = Math.atan2(mouse.worldX - p.x, mouse.worldZ - p.z);
  }
  aimReticle.position.set(mouse.worldX, 0.28, mouse.worldZ);

  p.mesh.position.set(p.x, p.mesh.userData.isBlenderHero && (inX !== 0 || inZ !== 0) ? Math.abs(Math.sin(p.walkPhase)) * 0.22 : 0, p.z);
  p.mesh.rotation.y = p.angle;
  const swing = (inX !== 0 || inZ !== 0) ? Math.sin(p.walkPhase) * 0.48 : 0;
  p.mesh.userData.legL.rotation.x = swing;
  p.mesh.userData.legR.rotation.x = -swing;

  // Isometric 3D Camera
  const lookX = clamp((mouse.worldX - p.x) * 0.16, -6.5, 6.5);
  const lookZ = clamp((mouse.worldZ - p.z) * 0.16, -6.5, 6.5);
  state.camTarget.x += (p.x + lookX - state.camTarget.x) * Math.min(1, dt * 8);
  state.camTarget.z += (p.z + lookZ - state.camTarget.z) * Math.min(1, dt * 8);

  const horizDist = Math.cos(camPitch) * camDistance;
  const vertDist = Math.sin(camPitch) * camDistance;
  const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
  const shakeZ = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;

  camera.position.set(
    state.camTarget.x + Math.sin(camYaw) * horizDist + shakeX,
    vertDist,
    state.camTarget.z + Math.cos(camYaw) * horizDist + shakeZ
  );
  camera.lookAt(state.camTarget.x, 1.4, state.camTarget.z);
  world.updateBuildingCutaway(camera.position, p, dt);
  world.updatePlaqueScales(camDistance);

  // Update Dynamic Lights
  flashlight.position.set(p.x, 3.2, p.z);
  flashlight.target.position.set(p.x + Math.sin(p.angle) * 24, 0.2, p.z + Math.cos(p.angle) * 24);
  playerAura.position.set(p.x, 4.5, p.z);
  sunLight.position.set(p.x + 55 - darkness * 25, 105 - darkness * 42, p.z + 40);
  sunLight.target.position.set(p.x, 0, p.z);

  if (world.lampPositions.length > 0) {
    const sorted = world.lampPositions
      .map((lp) => ({ lp, d: (lp.x - p.x) ** 2 + (lp.z - p.z) ** 2 }))
      .sort((a, b) => a.d - b.d);
    for (let i = 0; i < streetLights.length; i++) {
      if (sorted[i]) {
        streetLights[i].position.set(sorted[i].lp.x, 7.1, sorted[i].lp.z);
        streetLights[i].intensity = nvgEnabled ? 20 : (nightLampBlend || 0) * 95;
      }
    }
  }

  if (p.fireCd > 0) p.fireCd -= dt;
  if (p.muzzleFlash > 0) {
    p.muzzleFlash -= dt;
    muzzleLight.position.set(p.x + Math.sin(p.angle) * 1.6, 1.5, p.z + Math.cos(p.angle) * 1.6);
    p.mesh.userData.flashCone.visible = true;
  } else {
    muzzleLight.intensity = 0;
    p.mesh.userData.flashCone.visible = false;
  }
  if (state.explosionLightTimer > 0) {
    state.explosionLightTimer -= dt;
    explosionLight.intensity = Math.max(0, (state.explosionLightTimer / 0.32) * 150);
  }
  if (p.hurtFlash > 0) p.hurtFlash -= dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.5);

  if (p.reloadTimer > 0) {
    p.reloadTimer -= dt;
    if (p.reloadTimer <= 0) {
      const w = getActiveWeapon();
      if (w) {
        if (w.infiniteAmmo) p.magAmmo[w.id] = w.magSize;
        else {
          const take = Math.min(w.magSize - p.magAmmo[w.id], p.reserveAmmo[w.ammoType]);
          p.magAmmo[w.id] += take; p.reserveAmmo[w.ammoType] -= take;
        }
      }
    }
  }
  if (mouse.down || touchState.firing || autoAimFiring) fireActiveWeapon();

  // Update 3D AI Squad Teammates (Komandos nariai — follow hero, shoot zombies, show on minimap!)
  for (const tm of state.teammates) {
    if (tm.reviveTimer > 0) {
      tm.reviveTimer -= dt;
      tm.mesh.position.y = -0.35;
      if (tm.reviveTimer <= 0) {
        tm.hp = tm.maxHp;
        tm.mesh.position.y = 0;
        toast(`🔵 ${tm.name} vėl kovoje!`, 'info');
      }
      continue;
    }

    // Follow player smoothly at flank offset
    const formX = p.x + tm.offsetX * Math.cos(camYaw) + tm.offsetZ * Math.sin(camYaw);
    const formZ = p.z - tm.offsetX * Math.sin(camYaw) + tm.offsetZ * Math.cos(camYaw);
    const fdx = formX - tm.x, fdz = formZ - tm.z;
    const fDist = Math.hypot(fdx, fdz);
    let moving = false;

    if (fDist > 42) {
      // Regroup if stuck far behind a Žirmūnai block
      const safe = world.findSafeOpenPoint(formX, formZ, 1.5);
      tm.x = safe.x; tm.z = safe.z;
    } else if (fDist > 2.2) {
      const spd = Math.min(getPlayerSpeed() * 0.98, 4.5 + fDist * 0.75);
      tm.x += (fdx / fDist) * spd * dt;
      tm.z += (fdz / fDist) * spd * dt;
      tm.walkPhase += dt * 13;
      moving = true;
    }

    // Soft separation from player & other teammate
    for (const other of state.teammates) {
      if (other === tm) continue;
      const ox = tm.x - other.x, oz = tm.z - other.z;
      const od = Math.hypot(ox, oz) || 0.01;
      if (od < 2.6) { tm.x += (ox / od) * (2.6 - od) * 0.5; tm.z += (oz / od) * (2.6 - od) * 0.5; }
    }
    world.resolveBuildingCollisions(tm, tm.r);

    // Medic teammate periodically heals player when nearby & injured
    if (tm.role === 'medic') {
      tm.healCd -= dt;
      if (tm.healCd <= 0 && p.hp < p.maxHp * 0.85 && Math.hypot(tm.x - p.x, tm.z - p.z) < 11) {
        tm.healCd = 9.0;
        p.hp = Math.min(p.maxHp, p.hp + 14);
        spawnParticles3D(p.x, 1.8, p.z, 0x4ade80, 8, 4, 0.45, 0.9);
        toast(`🔵 ${tm.name} pagydė tave (+14 HP)!`, 'info');
      }
    }

    // Auto-target nearest zombie
    tm.fireCd -= dt;
    let target = null, bestD = tm.range;
    for (const e of state.enemies) {
      const d = Math.hypot(e.x - tm.x, e.z - tm.z);
      if (d < bestD) { bestD = d; target = e; }
    }
    if (target) {
      tm.angle = Math.atan2(target.x - tm.x, target.z - tm.z);
      if (tm.fireCd <= 0) {
        tm.fireCd = 60 / tm.fireRateRpm;
        const a = tm.angle + (Math.random() - 0.5) * 0.08;
        const m = new THREE.Mesh(bulletGeo, new THREE.MeshBasicMaterial({ color: tm.color }));
        m.position.set(tm.x + Math.sin(a) * 1.8, 1.9, tm.z + Math.cos(a) * 1.8);
        m.rotation.y = a;
        fxGroup.add(m);
        state.bullets.push({
          x: m.position.x, z: m.position.z, vx: Math.sin(a) * 86, vz: Math.cos(a) * 86, angle: a,
          damage: tm.damage * p.mods.dmgMult, damageType: 'ballistic', category: 'assault_rifle',
          pierceLeft: 0, splashRadius: 0, knockback: 3.5, color: tm.color,
          life: 0.75, maxLife: 0.75, hitSet: new Set(), mesh: m
        });
      }
    } else if (moving) {
      tm.angle = Math.atan2(fdx, fdz);
    }

    tm.mesh.position.set(tm.x, 0, tm.z);
    tm.mesh.rotation.y = tm.angle;
    const tSw = moving ? Math.sin(tm.walkPhase) * 0.45 : 0;
    tm.mesh.userData.legL.rotation.x = tSw;
    tm.mesh.userData.legR.rotation.x = -tSw;
  }

  // Update Deployed 3D Gatling Turrets!
  for (const t of state.turrets) {
    t.fireCd -= dt;
    if (state.enemies.length > 0) {
      let best = null, bestD = t.range;
      for (const e of state.enemies) {
        const d = Math.hypot(e.x - t.x, e.z - t.z);
        if (d < bestD) { bestD = d; best = e; }
      }
      if (best) {
        const a = Math.atan2(best.x - t.x, best.z - t.z);
        t.mesh.userData.head.rotation.y = a;
        if (t.fireCd <= 0) {
          t.fireCd = 60 / t.fireRateRpm;
          SFX.playWeapon('rifle_ak');
          const m = new THREE.Mesh(bulletGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
          m.position.set(t.x, 1.0, t.z); m.rotation.y = a;
          fxGroup.add(m);
          state.bullets.push({
            x: t.x, z: t.z, vx: Math.sin(a) * 90, vz: Math.cos(a) * 90, angle: a,
            damage: t.damage, damageType: 'ballistic', category: 'minigun',
            pierceLeft: 0, splashRadius: 0, knockback: 3.5, color: '#38bdf8',
            life: 0.7, maxLife: 0.7, hitSet: new Set(), mesh: m
          });
        }
      }
    }
  }

  // Autonomous Combat Drone
  if (p.drone) {
    const d = p.drone;
    d.orbitAngle += dt * 2.3;
    d.x += (p.x + Math.cos(d.orbitAngle) * 2.6 - d.x) * Math.min(1, dt * 10);
    d.z += (p.z + Math.sin(d.orbitAngle) * 2.6 - d.z) * Math.min(1, dt * 10);
    d.mesh.position.set(d.x, 2.35 + Math.sin(state.time * 5) * 0.18, d.z);
    d.mesh.rotation.y += dt * 3;
    d.fireCd -= dt;
    if (d.fireCd <= 0 && state.enemies.length > 0) {
      let best = null, bestD = d.range;
      for (const e of state.enemies) {
        const dist = Math.hypot(e.x - d.x, e.z - d.z);
        if (dist < bestD) { bestD = dist; best = e; }
      }
      if (best) {
        const a = Math.atan2(best.x - d.x, best.z - d.z);
        d.fireCd = 60 / d.fireRateRpm;
        const m = new THREE.Mesh(orbGeo, new THREE.MeshBasicMaterial({ color: d.color }));
        m.position.set(d.x, 2.2, d.z); fxGroup.add(m);
        state.bullets.push({
          x: d.x, z: d.z, vx: Math.sin(a) * 78, vz: Math.cos(a) * 78, angle: a,
          damage: d.damage * p.mods.dmgMult, damageType: 'energy', category: 'plasma',
          pierceLeft: 0, splashRadius: 0, knockback: 1.8, color: d.color,
          life: 0.7, maxLife: 0.7, hitSet: new Set(), mesh: m
        });
      }
    }
  }

  // Massive Alien Shooter 2 Wave Spawner (multi-burst swarms — tuned for 60 FPS on phones!)
  if (state.toSpawn > 0) {
    state.spawnCd -= dt;
    if (state.spawnCd <= 0 && state.enemies.length < MAX_ACTIVE_ENEMIES) {
      const burst = Math.min(state.toSpawn, state.wave >= 4 ? 4 : state.wave >= 2 ? 3 : 2);
      for (let k = 0; k < burst; k++) {
        spawnEnemy(pickArchetypeForWave(state.wave), pickTierForDarkness(darkness), false);
        state.toSpawn -= 1;
      }
      state.spawnCd = Math.max(0.16, 0.46 - state.wave * 0.032);
    }
  } else if (state.enemies.length === 0) {
    state.waveTimer -= dt;
    if (state.waveTimer <= 0) {
      state.wave += 1;
      state.toSpawn = 30 + state.wave * 18;
      state.waveTimer = 2.0;
      const newDark = getDarknessLevel();
      toast(`☠️ MASINĖ BANGA ${state.wave} (${state.toSpawn} PRIEŠŲ) — ${getTimePhaseLabel(newDark)}!`, 'danger');
      if (state.wave % 3 === 0) spawnBoss();
    }
  }

  // Player Bullets
  for (let i = state.bullets.length - 1; i >= 0; i--) {
    const b = state.bullets[i];
    b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt;
    b.mesh.position.set(b.x, 2.0, b.z);
    if (b.category === 'flame') b.mesh.scale.setScalar(1.3 + (1 - b.life / b.maxLife) * 2.1);

    let remove = b.life <= 0;
    if (!remove && world.isInsideAnyBuilding(b.x, b.z, 0.15)) {
      if (b.splashRadius > 0) triggerExplosion(b.x, b.z, b.splashRadius, b.damage, true);
      else spawnParticles3D(b.x, 1.1, b.z, b.color, 4, 5, 0.2, 0.6);
      remove = true;
    }
    if (!remove) {
      for (const bar of world.barrels) {
        if (!bar.exploded && Math.hypot(b.x - bar.x, b.z - bar.z) <= bar.r + 0.45) {
          bar.hp -= b.damage;
          if (bar.hp <= 0) { bar.exploded = true; bar.mesh.visible = false; triggerExplosion(bar.x, bar.z, 11.5, 250, true); }
          if (b.splashRadius > 0) triggerExplosion(b.x, b.z, b.splashRadius, b.damage, true);
          remove = true; break;
        }
      }
    }
    if (!remove) {
      for (const c of world.crates) {
        if (c.mesh.visible && Math.hypot(b.x - c.x, b.z - c.z) <= c.r + 0.35) {
          if (b.splashRadius > 0) triggerExplosion(b.x, b.z, b.splashRadius, b.damage, true);
          else damageCrate(c, b.damage);
          remove = true; break;
        }
      }
    }
    if (!remove) {
      for (let ei = state.enemies.length - 1; ei >= 0; ei--) {
        const e = state.enemies[ei];
        if (b.hitSet.has(e)) continue;
        if (Math.hypot(b.x - e.x, b.z - e.z) <= e.r + (b.category === 'flame' ? 1.1 : 0.42)) {
          b.hitSet.add(e);
          if (b.lightning) triggerChainLightningFrom(e.x, e.z, e);
          if (b.category === 'rocket_launcher') {
            triggerExplosion(b.x, b.z, b.splashRadius, b.damage, true);
            remove = true; break;
          } else if (b.splashRadius > 0 && (b.category === 'plasma' || b.category === 'magma')) {
            spawnParticles3D(b.x, 1.0, b.z, b.color, 8, 7, 0.25, 0.9);
            for (let j = state.enemies.length - 1; j >= 0; j--) {
              const oe = state.enemies[j];
              if (Math.hypot(oe.x - b.x, oe.z - b.z) <= b.splashRadius + oe.r) {
                damageEnemy(oe, b.damage * (oe === e ? 1 : 0.55), b.damageType);
                if (b.category === 'magma') { oe.burnTimer = 3.0; oe.burnDps = 24; }
              }
            }
          } else {
            e.vx += Math.sin(b.angle) * b.knockback;
            e.vz += Math.cos(b.angle) * b.knockback;
            if (b.category === 'flame') { e.burnTimer = 3.2; e.burnDps = 20; }
            damageEnemy(e, b.damage, b.damageType);
          }
          if (b.pierceLeft > 0) b.pierceLeft -= 1; else { remove = true; break; }
        }
      }
    }
    if (remove) { fxGroup.remove(b.mesh); state.bullets.splice(i, 1); }
  }

  // Enemy Projectiles
  for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
    const eb = state.enemyBullets[i];
    eb.x += eb.vx * dt; eb.z += eb.vz * dt; eb.life -= dt;
    eb.mesh.position.set(eb.x, 1.15, eb.z);
    let hit = eb.life <= 0 || !!world.isInsideAnyBuilding(eb.x, eb.z, 0.1);
    if (!hit && Math.hypot(eb.x - p.x, eb.z - p.z) <= p.r + 0.45) {
      if (eb.kind === 'rocket') triggerExplosion(eb.x, eb.z, 6.2, eb.damage, false);
      else damagePlayer(eb.damage);
      hit = true;
    }
    if (hit) { fxGroup.remove(eb.mesh); state.enemyBullets.splice(i, 1); }
  }

  // Zombies AI
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    if (e.hitFlash > 0) {
      e.hitFlash -= dt;
      e.mesh.userData.skinMat.emissive.setHex(e.hitFlash > 0 ? 0xffffff : (e.burnTimer > 0 ? 0xff4500 : 0x000000));
      e.mesh.userData.skinMat.emissiveIntensity = e.hitFlash > 0 ? 0.7 : 0.4;
    }
    if (e.slowTimer > 0) e.slowTimer -= dt;
    if (e.tier.regen > 0 && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.tier.regen * dt);
    if (e.burnTimer > 0) {
      e.burnTimer -= dt;
      e.hp -= e.burnDps * dt;
      if (Math.random() < 0.25) spawnParticles3D(e.x, 1.2, e.z, 0xff6d00, 1, 2.5, 0.25, 0.8);
      if (e.hp <= 0) { damageEnemy(e, 1, 'fire'); continue; }
    }

    const dx = p.x - e.x, dz = p.z - e.z;
    const dist = Math.hypot(dx, dz) || 1;
    e.angle = Math.atan2(dx, dz);
    const slowMult = e.slowTimer > 0 ? 0.4 : 1.0;
    e.walkPhase += dt * e.speed * slowMult * 1.9;
    e.zigPhase += dt * 4.0;

    let sepX = 0, sepZ = 0;
    for (let j = 0; j < state.enemies.length; j++) {
      if (i === j) continue;
      const o = state.enemies[j];
      const ox = e.x - o.x, oz = e.z - o.z;
      const minD = e.r + o.r + 0.35;
      const dSq = ox * ox + oz * oz;
      if (dSq > 0 && dSq < minD * minD) {
        const d = Math.sqrt(dSq);
        const push = ((minD - d) / minD) * 7.5;
        sepX += (ox / d) * push; sepZ += (oz / d) * push;
      }
    }

    let mvX = dx / dist, mvZ = dz / dist;
    if (e.role === 'fast_spitter') {
      const perp = Math.sin(e.zigPhase) * 0.6;
      mvX += (-dz / dist) * perp; mvZ += (dx / dist) * perp;
    } else if (e.role === 'ranged_shooter' && dist < e.preferredRange) {
      mvX = (-dz / dist) * 0.7; mvZ = (dx / dist) * 0.7;
    }

    e.vx *= Math.pow(0.04, dt); e.vz *= Math.pow(0.04, dt);
    e.x += (mvX * e.speed * slowMult + sepX + e.vx) * dt;
    e.z += (mvZ * e.speed * slowMult + sepZ + e.vz) * dt;
    world.resolveBuildingCollisions(e, e.r);

    e.mesh.position.set(e.x, 0, e.z);
    e.mesh.rotation.y = e.angle;
    const zSw = Math.sin(e.walkPhase) * 0.52;
    e.mesh.userData.legL.rotation.x = zSw; e.mesh.userData.legR.rotation.x = -zSw;
    e.mesh.userData.armL.rotation.x = -0.25 + zSw * 0.25; e.mesh.userData.armR.rotation.x = -0.25 - zSw * 0.25;

    e.atkTimer -= dt;
    if (e.atkTimer <= 0) {
      if (dist <= e.r + p.r + 0.85) {
        damagePlayer(e.damage); e.atkTimer = e.attackCd;
      } else if (dist <= e.attackRange && (e.role === 'ranged_shooter' || e.role === 'heavy_tank' || (e.role === 'fast_spitter' && e.tier.tier >= 2))) {
        e.atkTimer = e.attackCd;
        const isRocket = (e.role === 'ranged_shooter' || e.role === 'heavy_tank') && (e.tier.tier >= 3 || e.isBoss);
        const isAcid = e.role === 'fast_spitter';
        const shots = isAcid ? 3 : (e.isBoss && darkness > 0.6 ? 3 : 1);
        for (let s = 0; s < shots; s++) {
          const a = e.angle + (shots > 1 ? (s - 1) * 0.16 : 0);
          const spd = isRocket ? 24 : 28;
          const col = isRocket ? 0xff5722 : isAcid ? 0x84cc16 : 0x22d3ee;
          const m = new THREE.Mesh(orbGeo, new THREE.MeshBasicMaterial({ color: col }));
          m.position.set(e.x, 1.2, e.z); fxGroup.add(m);
          state.enemyBullets.push({
            x: e.x, z: e.z, vx: Math.sin(a) * spd, vz: Math.cos(a) * spd,
            damage: e.damage * (isAcid ? 0.6 : 0.82), kind: isRocket ? 'rocket' : isAcid ? 'acid' : 'plasma',
            life: 1.8, mesh: m
          });
        }
      }
    }
  }

  // Pickups & Spinning Gold Coins
  for (let i = state.pickups.length - 1; i >= 0; i--) {
    const pk = state.pickups[i];
    pk.life -= dt;
    pk.mesh.rotation.z += dt * 4.0;
    pk.mesh.position.y = 0.52 + Math.sin(state.time * 4.5 + i) * 0.12;
    const d = Math.hypot(pk.x - p.x, pk.z - p.z);
    if (d < p.mods.magnetRange) {
      pk.x += ((p.x - pk.x) / (d || 1)) * 18 * dt;
      pk.z += ((p.z - pk.z) / (d || 1)) * 18 * dt;
      pk.mesh.position.x = pk.x; pk.mesh.position.z = pk.z;
    }
    if (d < p.r + 1.05) {
      if (pk.kind === 'coin') {
        SFX.playCoin();
        const gained = Math.max(1, Math.round(pk.amount * p.mods.coinMult));
        state.runCoins += gained; meta.coins += gained; saveMetaProgress(meta);
        spawnFloatingText(p.x, 3.2, p.z, `+🪙${gained}`, 'coin');
      }
      else {
        SFX.playPickup();
        if (pk.kind === 'medkit') { p.medkits += 1; toast('+1 Vaistinėlė', 'info'); }
        else if (pk.kind === 'ammo_shells') { p.reserveAmmo.shells += 18; toast('+18 Šratinio šovinių', 'info'); }
        else if (pk.kind === 'ammo_rifle') { p.reserveAmmo.rifle += 75; toast('+75 Automato šovinių', 'info'); }
        else if (pk.kind === 'ammo_energy') { p.reserveAmmo.energy += 45; toast('+45 Energijos celės', 'info'); }
      }
      entityGroup.remove(pk.mesh); state.pickups.splice(i, 1);
    } else if (pk.life <= 0) { entityGroup.remove(pk.mesh); state.pickups.splice(i, 1); }
  }

  // Flying 3D Gore Gibs, Brains & Bones with Gravity, Bounce & Blood Trail!
  for (const gb of state.gibs) {
    if (gb.settled) continue;
    gb.vy -= 24 * dt;
    gb.mesh.position.x += gb.vx * dt;
    gb.mesh.position.y += gb.vy * dt;
    gb.mesh.position.z += gb.vz * dt;
    gb.mesh.rotation.x += gb.rx * dt;
    gb.mesh.rotation.y += gb.ry * dt;
    if (gb.mesh.position.y <= 0.22) {
      gb.mesh.position.y = 0.22;
      if (gb.bounces < 2 && Math.abs(gb.vy) > 2.2) {
        gb.vy = -gb.vy * 0.38;
        gb.vx *= 0.55;
        gb.vz *= 0.55;
        gb.bounces += 1;
        world.paintBlood(gb.mesh.position.x, gb.mesh.position.z, bloodMode, 2, 0.34);
      } else {
        gb.settled = true;
      }
    }
  }

  // Particles, Shockwave Rings & Lightning Bolts
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.vy -= 18 * dt;
    pt.mesh.position.x += pt.vx * dt;
    pt.mesh.position.y = Math.max(0.15, pt.mesh.position.y + pt.vy * dt);
    pt.mesh.position.z += pt.vz * dt;
    pt.life -= dt; pt.mesh.scale.multiplyScalar(0.95);
    if (pt.life <= 0) { fxGroup.remove(pt.mesh); state.particles.splice(i, 1); }
  }
  for (let i = state.rings.length - 1; i >= 0; i--) {
    const rg = state.rings[i];
    rg.life -= dt;
    const t = 1 - Math.max(0, rg.life / rg.maxLife);
    rg.mesh.scale.setScalar(0.5 + t * rg.maxRadius);
    rg.mesh.material.opacity = (1 - t) * 0.85;
    if (rg.life <= 0) { fxGroup.remove(rg.mesh); state.rings.splice(i, 1); }
  }
  for (let i = state.lightningBolts.length - 1; i >= 0; i--) {
    const lb = state.lightningBolts[i];
    lb.life -= dt;
    if (lb.life <= 0) { fxGroup.remove(lb.line); state.lightningBolts.splice(i, 1); }
  }

  // Žirmūnų g. 121 Home Base Safe-House Bonus!
  const home = world.homeTarget;
  const distTo121 = Math.hypot(home.x - p.x, home.z - p.z);
  if (distTo121 <= 30 && state.homeClaimedWave < state.wave) {
    state.homeClaimedWave = state.wave;
    p.hp = p.maxHp;
    p.armor = p.maxArmor;
    p.reserveAmmo.shells += 24;
    p.reserveAmmo.rifle += 120;
    p.reserveAmmo.rockets += 4;
    p.reserveAmmo.energy += 60;
    addPersistentCoins(100);
    SFX.playLegendary();
    spawnShockwaveRing(p.x, p.z, 9.5, 0x4ade80, 0.65);
    spawnFloatingText(p.x, 3.8, p.z, '🏠 121 BAZĖ: +HP +AMMO +100🪙', 'heal');
    toast('🏠 ŽIRMŪNŲ G. 121 NAMŲ BAZĖ! Pilnas HP/Šarvai, Amunicija ir +100 🪙!', 'info');

    // First time arriving at Žirmūnų g. 121 deploys a permanent Home Defense Turret outside the entrance!
    if (!state.homeTurretSpawned) {
      state.homeTurretSpawned = true;
      const tPos = world.findSafeOpenPoint(p.x, p.z, 1.5);
      const tMesh = createTurretMesh();
      tMesh.position.set(tPos.x, 0, tPos.z);
      entityGroup.add(tMesh);
      state.turrets.push({ x: tPos.x, z: tPos.z, range: 32, damage: 38 * p.mods.dmgMult, fireRateRpm: 500, fireCd: 0, mesh: tMesh });
      toast('🗼 PRIE ŽIRMŪNŲ 121 PASTATYTAS GYNYBINIS BOKŠTELIS!', 'info');
    }
  }

  // Project 3D Floating Combat Numbers to Screen
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.life -= dt;
    ft.y += dt * 2.2;
    if (ft.life <= 0) {
      ft.el.remove();
      state.floatingTexts.splice(i, 1);
      continue;
    }
    projVec.set(ft.x, ft.y, ft.z).project(camera);
    if (projVec.z > 1) { ft.el.style.display = 'none'; continue; }
    ft.el.style.display = 'block';
    const sx = (projVec.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
    ft.el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
    ft.el.style.opacity = String(Math.min(1, (ft.life / ft.maxLife) * 1.4));
  }

  frameCounter += 1;
  world.flushDecals();
  updateHud();
  if (!isMobile || frameCounter % 2 === 0) drawRadar();
  syncMobileControlsVisibility();
}

// --- Compact Top-Right Žirmūnai Tactical Minimap (Roads, Buildings, 121 Arrow, Red Enemies, Blue Squadmates!) ---
let minimapExpanded = false;
if (isMobile) {
  minimapCanvas.width = 88;
  minimapCanvas.height = 88;
}

function toggleMinimapSize() {
  minimapExpanded = !minimapExpanded;
  minimapBox.classList.toggle('expanded', minimapExpanded);
  const sz = minimapExpanded ? (isMobile ? 172 : 240) : (isMobile ? 88 : 132);
  minimapCanvas.width = sz;
  minimapCanvas.height = sz;
  btnMinimapSize.textContent = minimapExpanded ? '−' : '+';
}

function drawRadar() {
  if (!state || !world) return;
  const W = minimapCanvas.width, H = minimapCanvas.height;
  const cx = W / 2, cy = H / 2;
  // Compact tactical zoom scaled cleanly to smaller minimap canvas
  const scale = minimapExpanded ? (isMobile ? 0.34 : 0.42) : (isMobile ? 0.30 : 0.38);
  const p = state.player;
  const cosY = Math.cos(-camYaw);
  const sinY = Math.sin(-camYaw);

  function toMini(wx, wz) {
    const dx = wx - p.x;
    const dz = wz - p.z;
    const rx = dx * cosY - dz * sinY;
    const rz = dx * sinY + dz * cosY;
    return [cx + rx * scale, cy + rz * scale];
  }

  // Dark tactical slate map background
  rctx.clearRect(0, 0, W, H);
  rctx.fillStyle = '#07111a';
  rctx.fillRect(0, 0, W, H);

  // Subtle tactical grid
  rctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  rctx.lineWidth = 1;
  const step = minimapExpanded ? 44 : 32;
  rctx.beginPath();
  for (let x = step; x < W; x += step) { rctx.moveTo(x, 0); rctx.lineTo(x, H); }
  for (let y = step; y < H; y += step) { rctx.moveTo(0, y); rctx.lineTo(W, y); }
  rctx.stroke();

  // 1. Real Žirmūnai Roads on Minimap
  for (const road of world.mapData.roads) {
    if (road.pts.length < 2) continue;
    if (road.isFoot && !minimapExpanded) continue;
    rctx.strokeStyle = road.isMajor ? 'rgba(148, 163, 184, 0.55)' : 'rgba(100, 116, 139, 0.28)';
    rctx.lineWidth = road.isMajor ? Math.max(2.2, road.width * scale * 0.42) : 1.2;
    rctx.beginPath();
    road.pts.forEach(([px, pz], idx) => {
      const [mx, my] = toMini(px, pz);
      if (idx === 0) rctx.moveTo(mx, my); else rctx.lineTo(mx, my);
    });
    rctx.stroke();
  }

  // 2. Real Žirmūnai Building Footprints (with Žirmūnų g. 121 highlighted in glowing gold!)
  const home = world.homeTarget;
  for (const b of world.buildingColliders) {
    const [bx, by] = toMini(b.cx, b.cz);
    if (bx < -40 || bx > W + 40 || by < -40 || by > H + 40) continue;
    const is121 = b.id === home.buildingId || b.name === 'Žirmūnų g. 121';
    rctx.fillStyle = is121 ? 'rgba(250, 204, 21, 0.78)' : 'rgba(51, 65, 85, 0.82)';
    rctx.strokeStyle = is121 ? '#fef08a' : 'rgba(148, 163, 184, 0.35)';
    rctx.lineWidth = is121 ? 2 : 0.8;
    rctx.beginPath();
    b.pts.forEach(([px, pz], idx) => {
      const [mx, my] = toMini(px, pz);
      if (idx === 0) rctx.moveTo(mx, my); else rctx.lineTo(mx, my);
    });
    rctx.closePath();
    rctx.fill();
    rctx.stroke();

    if (is121) {
      rctx.fillStyle = '#0f172a';
      rctx.font = 'bold 10px "Segoe UI", sans-serif';
      rctx.textAlign = 'center';
      rctx.textBaseline = 'middle';
      rctx.fillText('121', bx, by);
    }
  }

  // 3. Deployed Turrets (light blue squares)
  for (const t of state.turrets) {
    const [mx, my] = toMini(t.x, t.z);
    if (mx > 3 && mx < W - 3 && my > 3 && my < H - 3) {
      rctx.fillStyle = '#7dd3fc';
      rctx.fillRect(mx - 3, my - 3, 6, 6);
    }
  }

  // 4. Enemies — RED DOTS (Bosses = pulsing larger crimson/gold dot!)
  for (const e of state.enemies) {
    const [mx, my] = toMini(e.x, e.z);
    if (mx > 2 && mx < W - 2 && my > 2 && my < H - 2) {
      if (e.isBoss) {
        rctx.fillStyle = '#ef4444';
        rctx.beginPath(); rctx.arc(mx, my, 5.2, 0, Math.PI * 2); rctx.fill();
        rctx.strokeStyle = '#facc15'; rctx.lineWidth = 1.6; rctx.stroke();
      } else {
        rctx.fillStyle = '#ef4444';
        rctx.beginPath(); rctx.arc(mx, my, 2.7, 0, Math.PI * 2); rctx.fill();
      }
    }
  }

  // 5. Team Members (Komandos nariai) — BRIGHT BLUE/CYAN DOTS with crisp white border!
  for (const tm of state.teammates) {
    const [mx, my] = toMini(tm.x, tm.z);
    const cmx = clamp(mx, 6, W - 6);
    const cmy = clamp(my, 6, H - 6);
    rctx.fillStyle = '#38bdf8';
    rctx.beginPath(); rctx.arc(cmx, cmy, 4.0, 0, Math.PI * 2); rctx.fill();
    rctx.strokeStyle = '#ffffff'; rctx.lineWidth = 1.3; rctx.stroke();
  }
  if (p.drone) {
    const [dx, dy] = toMini(p.drone.x, p.drone.z);
    rctx.fillStyle = '#22d3ee';
    rctx.beginPath(); rctx.arc(clamp(dx, 5, W - 5), clamp(dy, 5, H - 5), 2.8, 0, Math.PI * 2); rctx.fill();
  }

  // 6. Player (You) — Bright Green Dot + Facing Cone
  const aimRotX = Math.sin(p.angle) * cosY - Math.cos(p.angle) * sinY;
  const aimRotZ = Math.sin(p.angle) * sinY + Math.cos(p.angle) * cosY;
  const aimScreenAng = Math.atan2(aimRotZ, aimRotX);

  rctx.fillStyle = 'rgba(74, 222, 128, 0.22)';
  rctx.beginPath();
  rctx.moveTo(cx, cy);
  rctx.arc(cx, cy, 24, aimScreenAng - 0.42, aimScreenAng + 0.42);
  rctx.closePath();
  rctx.fill();

  rctx.fillStyle = '#22c55e';
  rctx.beginPath(); rctx.arc(cx, cy, 4.4, 0, Math.PI * 2); rctx.fill();
  rctx.strokeStyle = '#ffffff'; rctx.lineWidth = 1.5; rctx.stroke();

  // 7. SMALL GLOWING ARROW ALWAYS POINTING TOWARD ŽIRMŪNŲ G. 121!
  const [hx, hy] = toMini(home.x, home.z);
  const dist121 = Math.round(Math.hypot(home.x - p.x, home.z - p.z));
  minimap121Dist.textContent = dist121 <= 26 ? '🏠 PRIE ŽRM 121!' : `➤ ŽRM 121: ${dist121} m`;
  minimap121Dist.classList.toggle('arrived', dist121 <= 26);

  const arrowAng = Math.atan2(hy - cy, hx - cx);
  const maxR = Math.min(cx, cy) - 13;
  const rawDistPx = Math.hypot(hx - cx, hy - cy);
  // Place small pointer arrow either right at the rim pointing toward 121, or hovering right next to 121 when close!
  const arrowDist = rawDistPx > maxR ? maxR : Math.max(18, rawDistPx - 12);
  const ax = cx + Math.cos(arrowAng) * arrowDist;
  const ay = cy + Math.sin(arrowAng) * arrowDist;

  rctx.save();
  rctx.translate(ax, ay);
  rctx.rotate(arrowAng);
  // Crisp small golden pointer arrow
  rctx.fillStyle = '#facc15';
  rctx.strokeStyle = '#0f172a';
  rctx.lineWidth = 1.5;
  rctx.beginPath();
  rctx.moveTo(8, 0);
  rctx.lineTo(-5, -5.5);
  rctx.lineTo(-2.5, 0);
  rctx.lineTo(-5, 5.5);
  rctx.closePath();
  rctx.fill();
  rctx.stroke();
  rctx.restore();

  // Small "121" badge tucked right behind the rim arrow when building 121 is off-minimap
  if (rawDistPx > maxR) {
    const lx = cx + Math.cos(arrowAng) * (maxR - 15);
    const ly = cy + Math.sin(arrowAng) * (maxR - 15);
    rctx.fillStyle = 'rgba(21, 58, 122, 0.92)';
    rctx.strokeStyle = '#facc15';
    rctx.lineWidth = 1;
    rctx.beginPath(); rctx.roundRect(lx - 13, ly - 7, 26, 14, 3); rctx.fill(); rctx.stroke();
    rctx.fillStyle = '#ffffff';
    rctx.font = 'bold 9px "Segoe UI", sans-serif';
    rctx.textAlign = 'center';
    rctx.textBaseline = 'middle';
    rctx.fillText('121', lx, ly + 0.5);
  }
}

// --- HUD, Hero Picker & Persistent Meta Armory UI ---
function renderWeaponSlots() {
  if (!state) return;
  const p = state.player;
  weaponSlotsEl.innerHTML = '';
  for (let slot = 1; slot <= 5; slot++) {
    const wid = p.slotWeapons[slot];
    const w = wid ? getWeaponDef(wid) : null;
    const btn = document.createElement('button');
    btn.type = 'button';
    const isEmpty = w && !w.infiniteAmmo && p.magAmmo[w.id] === 0 && p.reserveAmmo[w.ammoType] === 0;
    btn.className = 'weapon-slot' + (p.activeSlot === slot ? ' active' : '') + (!w ? ' locked' : '') + (isEmpty ? ' empty' : '');
    btn.innerHTML = `
      <span class="slot-num">[${slot}]</span>
      <span class="slot-name">${w ? w.name : 'Boso grobis'}</span>
      <span class="slot-ammo">${w ? (w.infiniteAmmo ? '∞' : `${p.magAmmo[w.id]} / ${p.reserveAmmo[w.ammoType]}`) : 'Legendary'}</span>
    `;
    btn.onclick = () => switchSlot(slot);
    weaponSlotsEl.appendChild(btn);
  }
}

function updateHud() {
  const p = state.player;
  const d = getDarknessLevel();
  hudWave.textContent = state.wave;
  hudEnemies.textContent = state.enemies.length + state.toSpawn;
  hudKills.textContent = state.kills;
  hudCoins.textContent = `🪙 ${meta.coins}`;
  hudTime.textContent = getTimePhaseLabel(d);

  let nearestLm = world.mapData.landmarks[0], bestD = Infinity;
  for (const lm of world.mapData.landmarks) {
    const dist = Math.hypot(lm.x - p.x, lm.z - p.z);
    if (dist < bestD) { bestD = dist; nearestLm = lm; }
  }
  hudLocation.textContent = `${nearestLm.name} (${Math.round(bestD)} m)`;

  hpFill.style.width = `${clamp((p.hp / p.maxHp) * 100, 0, 100)}%`;
  hpText.textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
  armorFill.style.width = p.maxArmor > 0 ? `${clamp((p.armor / p.maxArmor) * 100, 0, 100)}%` : '0%';
  armorText.textContent = `${Math.ceil(p.armor)}/${p.maxArmor}`;
  lvlNum.textContent = p.level;
  xpFill.style.width = `${clamp((p.xp / p.nextXp) * 100, 0, 100)}%`;
  xpText.textContent = `${p.xp}/${p.nextXp}`;

  hudMedkits.innerHTML = `[Q] Vaistinėlės: <strong>${p.medkits}</strong>`;
  hudTurrets.innerHTML = `[T] Bokšteliai: <strong>${state.turrets.length}${p.turretCharges > 0 ? ` (+${p.turretCharges})` : ''}</strong>`;
  hudDrone.innerHTML = `Dronas: <strong>${p.drone ? p.drone.name : '—'}</strong>`;

  // Melee & Super cooldown HUD buttons
  meleeBtn.classList.toggle('ready', p.meleeCd <= 0);
  meleeCdEl.textContent = p.meleeCd > 0 ? `${p.meleeCd.toFixed(1)}s` : 'PARUOŠTA';

  superBtn.classList.toggle('ready', p.superCd <= 0);
  superBtn.classList.toggle('active-super', p.superActiveTimer > 0);
  superCdEl.textContent = p.superActiveTimer > 0
    ? `AKTYVU ${p.superActiveTimer.toFixed(1)}s`
    : p.superCd > 0 ? `${Math.ceil(p.superCd)}s` : 'PARUOŠTA!';

  // Sync Mobile Touch Action Buttons
  if (mobileControlsActive) {
    mBtnMelee.classList.toggle('ready', p.meleeCd <= 0);
    mMeleeCd.textContent = p.meleeCd > 0 ? `${p.meleeCd.toFixed(1)}s` : 'MELEE';
    mBtnSuper.classList.toggle('ready', p.superCd <= 0);
    mBtnSuper.classList.toggle('active-super', p.superActiveTimer > 0);
    mSuperCd.textContent = p.superActiveTimer > 0
      ? `${p.superActiveTimer.toFixed(0)}s`
      : p.superCd > 0 ? `${Math.ceil(p.superCd)}s` : 'SUPER';
    mMedkitCnt.textContent = String(p.medkits);
    mBtnTurret.classList.toggle('hidden', p.turretCharges <= 0);
    mTurretCnt.textContent = String(p.turretCharges);
  }

  const w = getActiveWeapon();
  if (w) {
    activeWeaponNameEl.textContent = w.name;
    ammoMagEl.textContent = p.reloadTimer > 0 ? 'RLD' : p.magAmmo[w.id];
    ammoReserveEl.textContent = w.infiniteAmmo ? '∞' : p.reserveAmmo[w.ammoType];
    reloadHintEl.textContent = p.reloadTimer > 0 ? `Užtaisoma... ${p.reloadTimer.toFixed(1)}s` : '[R] Užtaisyti • [Ratukas] Zoom • [E] Sukti';
  }

  const slotEls = weaponSlotsEl.children;
  for (let slot = 1; slot <= 5; slot++) {
    const el = slotEls[slot - 1];
    if (!el) continue;
    const wid = p.slotWeapons[slot];
    const sw = wid ? getWeaponDef(wid) : null;
    const ammoSpan = el.querySelector('.slot-ammo');
    if (sw && ammoSpan) {
      ammoSpan.textContent = sw.infiniteAmmo ? '∞' : `${p.magAmmo[sw.id]} / ${p.reserveAmmo[sw.ammoType]}`;
      el.classList.toggle('empty', !sw.infiniteAmmo && p.magAmmo[sw.id] === 0 && p.reserveAmmo[sw.ammoType] === 0);
    }
  }

  const boss = state.enemies.find((e) => e.isBoss);
  if (boss) {
    bossBarWrap.classList.remove('hidden');
    bossNameEl.textContent = boss.name;
    bossFillEl.style.width = `${clamp((boss.hp / boss.maxHp) * 100, 0, 100)}%`;
  } else bossBarWrap.classList.add('hidden');

  document.body.style.boxShadow = p.hurtFlash > 0 ? `inset 0 0 90px rgba(220, 38, 38, ${p.hurtFlash * 2.2})` : 'none';
}

function renderMetaArmoryInto(gridEl, coinsLabelEl) {
  coinsLabelEl.textContent = `🪙 ${meta.coins}`;
  startMetaCoins.textContent = `🪙 ${meta.coins}`;
  gridEl.innerHTML = '';

  for (const upg of GAME_DATA.metaUpgrades) {
    const cur = metaLvl(upg.id);
    const maxed = cur >= upg.maxLevel;
    const cost = getMetaCost(upg, cur);
    const card = document.createElement('div');
    card.className = 'meta-card' + (cur > 0 ? ' owned' : '');
    card.innerHTML = `
      <div>
        <div class="meta-head">
          <strong>${upg.icon} ${upg.name}</strong>
          <span class="meta-lvl">LVL ${cur}/${upg.maxLevel}</span>
        </div>
        <p class="meta-desc">${upg.descPerLvl}</p>
      </div>
    `;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'shop-buy-btn';
    btn.textContent = maxed ? 'MAKSIMALUS LYGIS' : `PIRKTI — 🪙 ${cost}`;
    btn.disabled = maxed || meta.coins < cost;
    btn.onclick = () => {
      meta.coins -= cost;
      meta.upgrades[upg.id] = cur + 1;
      saveMetaProgress(meta);
      SFX.playShopBuy();
      renderMetaArmoryInto(gridEl, coinsLabelEl);
      renderHeroPicker();
    };
    card.appendChild(btn);
    gridEl.appendChild(card);
  }
}

function renderHeroPicker() {
  startMetaCoins.textContent = `🪙 ${meta.coins}`;
  if (startBestWave) startBestWave.textContent = `BANGA ${meta.bestWave}`;
  if (startBestKills) startBestKills.textContent = String(meta.bestKills);

  const curHero = getHeroDef(selectedHeroId);
  if (showcaseHeroName) showcaseHeroName.textContent = `${curHero.name.toUpperCase()} — ${curHero.title}`;
  if (showcaseHeroSkills) showcaseHeroSkills.textContent = `⚔️ ${curHero.melee.name} • 🔥 ${curHero.super.name}`;

  heroGrid.innerHTML = '';
  const bonusHp = metaLvl('meta_hp') * 25;
  const bonusArm = metaLvl('meta_armor') * 35;

  for (const h of GAME_DATA.heroes) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hero-card' + (h.id === selectedHeroId ? ' selected' : '');
    btn.innerHTML = `
      <div class="hero-top">
        <strong>${h.name}</strong>
        <span class="hero-role">${h.title}</span>
      </div>
      <div class="hero-stats-mini">❤️ ${h.baseHp + bonusHp} HP • 🛡️ ${h.baseArmor + bonusArm} ARM • 🏃 ${h.baseSpeed.toFixed(1)}</div>
      <div class="hero-skill"><b>⚔️ Melee:</b> ${h.melee.name}</div>
      <div class="hero-skill super"><b>🔥 Super (${h.super.cooldown}s):</b> ${h.super.name}</div>
    `;
    btn.onclick = () => { selectedHeroId = h.id; renderHeroPicker(); refreshMenuHeroPreview(); };
    heroGrid.appendChild(btn);
  }
}
renderHeroPicker();

function useMedkit() {
  if (!state || paused) return;
  const p = state.player;
  if (p.medkits > 0 && p.hp < p.maxHp) {
    p.medkits -= 1;
    p.hp = Math.min(p.maxHp, p.hp + 70);
    SFX.playPickup();
    toast('+70 HP atstatyta!', 'info');
    updateHud();
  }
}

function endGame() {
  running = false;
  paused = true;
  mouse.down = false;
  touchState.moveId = null; touchState.moveX = 0; touchState.moveZ = 0;
  touchState.aimId = null; touchState.aimX = 0; touchState.aimZ = 0; touchState.firing = false;
  if (joyMoveKnob) joyMoveKnob.style.transform = 'translate3d(0,0,0)';
  if (joyAimKnob) joyAimKnob.style.transform = 'translate3d(0,0,0)';
  syncMobileControlsVisibility();
  if (draftDialog.open) draftDialog.close();

  meta.bestWave = Math.max(meta.bestWave, state.wave);
  meta.bestKills = Math.max(meta.bestKills, state.kills);
  saveMetaProgress(meta);

  gameoverStats.innerHTML = `
    <div class="go-stat"><span>Pasiekta banga</span><strong>${state.wave}</strong></div>
    <div class="go-stat"><span>Pasiektas lygis</span><strong>LVL ${state.player.level}</strong></div>
    <div class="go-stat"><span>Nužudyta zombių</span><strong>${state.kills}</strong></div>
    <div class="go-stat"><span>Surinkta monetų</span><strong class="cash-txt">+🪙 ${state.runCoins}</strong></div>
  `;
  renderMetaArmoryInto(gameoverMetaGrid, gameoverCoinsEl);
  gameoverScreen.classList.remove('hidden');
}

// --- Input Events ---
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;

  // Quick-select 1/2/3 inside Roguelike or Legendary Draft modal!
  if (draftDialog.open) {
    if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') {
      const idx = Number(e.code.replace('Digit', '')) - 1;
      const cardBtn = draftCards.children[idx];
      if (cardBtn) cardBtn.click();
    }
    return;
  }

  if (!running || paused) return;
  if (e.code === 'Space') { e.preventDefault(); triggerMelee(); }
  if (e.code === 'KeyX') { e.preventDefault(); triggerSuper(); }
  if (e.code === 'Digit1') switchSlot(1);
  if (e.code === 'Digit2') switchSlot(2);
  if (e.code === 'Digit3') switchSlot(3);
  if (e.code === 'Digit4') switchSlot(4);
  if (e.code === 'Digit5') switchSlot(5);
  if (e.code === 'KeyR') startReload();
  if (e.code === 'KeyQ' || e.code === 'KeyH') useMedkit();
  if (e.code === 'KeyT' && state.player.turretCharges > 0) {
    state.player.turretCharges -= 1;
    deployTurretAtPlayer();
  }
  if (e.code === 'KeyM') { toggleMinimapSize(); }
  if (e.code === 'Equal' || e.code === 'NumpadAdd') camDistance = clamp(camDistance * 0.86, 20, 165);
  if (e.code === 'Minus' || e.code === 'NumpadSubtract') camDistance = clamp(camDistance * 1.16, 20, 165);
  if (e.code === 'KeyF') {
    nvgEnabled = !nvgEnabled;
    btnNvg.textContent = nvgEnabled ? '[F] NVG: ĮJ.' : '[F] NVG: IŠJ.';
  }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

renderer.domElement.addEventListener('mousemove', (e) => {
  mouse.ndcX = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
});
renderer.domElement.addEventListener('mousedown', (e) => {
  if (e.button === 0) { SFX.unlock(); mouse.down = true; }
  if (e.button === 2) { SFX.unlock(); triggerSuper(); }
});
renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('mouseup', (e) => { if (e.button === 0) mouse.down = false; });
renderer.domElement.addEventListener('wheel', (e) => {
  if (!running || paused) return;
  camDistance = clamp(camDistance * (e.deltaY > 0 ? 1.12 : 0.89), 20, 165);
});

btnZoomOut.onclick = () => { camDistance = clamp(camDistance * 1.22, 20, 165); };
btnZoomIn.onclick = () => { camDistance = clamp(camDistance * 0.82, 20, 165); };
btnMinimapSize.onclick = toggleMinimapSize;

meleeBtn.onclick = triggerMelee;
superBtn.onclick = triggerSuper;

btnArmoryStart.onclick = () => {
  renderMetaArmoryInto(armoryGrid, armoryCoinsEl);
  armoryDialog.showModal();
};
btnCloseArmory.onclick = () => armoryDialog.close();
draftDialog.addEventListener('cancel', (e) => e.preventDefault());

btnBlood.onclick = () => {
  bloodMode = bloodMode === 'red' ? 'green' : 'red';
  btnBlood.textContent = bloodMode === 'red' ? 'KRAUJAS: RAUDONAS' : 'KRAUJAS: ŽALIAS';
};
btnNvg.onclick = () => {
  nvgEnabled = !nvgEnabled;
  btnNvg.textContent = nvgEnabled ? '[F] NVG: ĮJ.' : '[F] NVG: IŠJ.';
};
btnMute.onclick = () => {
  const next = !SFX.isMuted();
  SFX.setMuted(next);
  btnMute.textContent = next ? 'GARSAS: IŠJ.' : 'GARSAS: ĮJ.';
};

function startNewRun() {
  if (!world) return;
  if (menuPreviewMesh) { scene.remove(menuPreviewMesh); menuPreviewMesh = null; }
  SFX.unlock();
  startScreen.classList.add('hidden');
  gameoverScreen.classList.add('hidden');
  initRun();
  running = true;
  paused = false;
  syncMobileControlsVisibility();
}

// --- Multi-Touch Mobile Twin-Stick, Action Buttons & Pinch-to-Zoom ---
function bindVirtualJoystick(zoneEl, knobEl, isAimStick) {
  if (!zoneEl || !knobEl) return;
  const maxR = 42;

  function updateFromTouch(t) {
    const rect = zoneEl.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    let dx = t.clientX - cx;
    let dy = t.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
    knobEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    const nx = dx / maxR;
    const ny = dy / maxR;
    if (isAimStick) {
      touchState.aimX = nx;
      touchState.aimZ = ny;
      touchState.firing = Math.hypot(nx, ny) > 0.18;
    } else {
      touchState.moveX = nx;
      touchState.moveZ = ny;
    }
  }

  function resetStick() {
    knobEl.style.transform = 'translate3d(0,0,0)';
    if (isAimStick) {
      touchState.aimId = null; touchState.aimX = 0; touchState.aimZ = 0; touchState.firing = false;
    } else {
      touchState.moveId = null; touchState.moveX = 0; touchState.moveZ = 0;
    }
  }

  zoneEl.addEventListener('touchstart', (e) => {
    e.preventDefault();
    SFX.unlock();
    const idKey = isAimStick ? 'aimId' : 'moveId';
    if (touchState[idKey] !== null) return;
    const t = e.changedTouches[0];
    touchState[idKey] = t.identifier;
    updateFromTouch(t);
  }, { passive: false });

  zoneEl.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const idKey = isAimStick ? 'aimId' : 'moveId';
    for (const t of e.changedTouches) {
      if (t.identifier === touchState[idKey]) { updateFromTouch(t); break; }
    }
  }, { passive: false });

  const endHandler = (e) => {
    const idKey = isAimStick ? 'aimId' : 'moveId';
    for (const t of e.changedTouches) {
      if (t.identifier === touchState[idKey]) { resetStick(); break; }
    }
  };
  zoneEl.addEventListener('touchend', endHandler, { passive: true });
  zoneEl.addEventListener('touchcancel', endHandler, { passive: true });
}

bindVirtualJoystick(joyMoveZone, joyMoveKnob, false);
bindVirtualJoystick(joyAimZone, joyAimKnob, true);

// Auto-enable mobile touch overlay on first touch even on touch laptops/tablets
window.addEventListener('touchstart', () => {
  if (!mobileControlsActive) {
    mobileControlsActive = true;
    document.body.classList.add('mobile-mode');
    syncMobileControlsVisibility();
  }
}, { passive: true, once: true });

// Two-finger Pinch-to-Zoom on the 3D Canvas
renderer.domElement.addEventListener('touchstart', (e) => {
  if (e.touches.length === 2) {
    touchState.pinchDist = Math.hypot(
      e.touches[0].clientX - e.touches[1].clientX,
      e.touches[0].clientY - e.touches[1].clientY
    );
  }
}, { passive: true });

renderer.domElement.addEventListener('touchmove', (e) => {
  if (e.touches.length === 2 && running && !paused) {
    e.preventDefault();
    const d = Math.hypot(
      e.touches[0].clientX - e.touches[1].clientX,
      e.touches[0].clientY - e.touches[1].clientY
    );
    if (touchState.pinchDist > 10 && d > 10) {
      camDistance = clamp(camDistance * (touchState.pinchDist / d), 20, 165);
    }
    touchState.pinchDist = d;
  }
}, { passive: false });

// Mobile Action Buttons
if (mBtnAutoAim) {
  mBtnAutoAim.onclick = () => {
    touchState.autoAim = !touchState.autoAim;
    mBtnAutoAim.classList.toggle('auto-on', touchState.autoAim);
    mBtnAutoAim.textContent = touchState.autoAim ? '⚡ AUTO' : '🎯 MAN.';
    toast(touchState.autoAim ? '⚡ Auto-šaudymas ĮJUNGTAS' : '🎯 Rankinis taikymas dešiniu vairalazdžiu', 'info');
  };
}
if (mBtnReload) mBtnReload.onclick = () => { SFX.unlock(); startReload(); };
if (mBtnMedkit) mBtnMedkit.onclick = () => { SFX.unlock(); useMedkit(); };
if (mBtnMelee) mBtnMelee.onclick = () => { SFX.unlock(); triggerMelee(); };
if (mBtnSuper) mBtnSuper.onclick = () => { SFX.unlock(); triggerSuper(); };
if (mBtnTurret) {
  mBtnTurret.onclick = () => {
    SFX.unlock();
    if (state && state.player.turretCharges > 0) {
      state.player.turretCharges -= 1;
      deployTurretAtPlayer();
    }
  };
}

btnStart.onclick = startNewRun;
btnRestart.onclick = startNewRun;
btnBackMenu.onclick = () => {
  gameoverScreen.classList.add('hidden');
  renderHeroPicker();
  startScreen.classList.remove('hidden');
  refreshMenuHeroPreview();
};

// --- Bootstrap 3D Žirmūnai World ---
btnStart.disabled = true;

buildZirmunaiWorld(scene).then((built) => {
  world = built;
  updateEnvironmentAtmosphere(0);
  const sp = world.spawnPoint;
  camera.position.set(sp.x, 22, sp.z + 24);
  camera.lookAt(sp.x - 4, 2.5, sp.z);
  loadingBanner.textContent = `1:1 VILNIUS • ${world.buildingColliders.length} PASTATAI • ${world.mapData.roads.length} GATVĖS`;
  btnStart.disabled = false;
  refreshMenuHeroPreview();
}).catch((err) => {
  loadingBanner.textContent = 'Klaida kraunant žemėlapį: ' + err.message;
  console.error(err);
});

let lastTs = 0;
function animate(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  if (!running && world) {
    // Cinematic slow camera showcase orbiting around the chosen 3D Hero on sunlit Žirmūnų street!
    const a = ts * 0.00022;
    const sp = world.spawnPoint;
    if (menuPreviewMesh) menuPreviewMesh.rotation.y = a * 1.4;
    camera.position.set(sp.x + Math.sin(a) * 18 - 3, 12.5, sp.z + Math.cos(a) * 18);
    camera.lookAt(sp.x - 4.2, 2.6, sp.z);
  } else {
    update(dt);
  }
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
