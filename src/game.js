(() => {
  const DATA = window.AS2.DATA;
  const SFX = window.AS2.Audio;

  const WORLD_W = 2200;
  const WORLD_H = 1600;
  const TILE = 64;

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const radarCanvas = document.getElementById("radar-canvas");
  const rctx = radarCanvas.getContext("2d");

  // Offscreen persistent blood, corpses, scorch craters & shell casings canvas
  const decalCanvas = document.createElement("canvas");
  decalCanvas.width = WORLD_W;
  decalCanvas.height = WORLD_H;
  const dctx = decalCanvas.getContext("2d");

  // Offscreen dynamic darkness/lighting canvas (matches viewport)
  const lightCanvas = document.createElement("canvas");
  const lctx = lightCanvas.getContext("2d");

  // UI elements
  const hudWave = document.getElementById("hud-wave");
  const hudEnemies = document.getElementById("hud-enemies");
  const hudKills = document.getElementById("hud-kills");
  const hudCash = document.getElementById("hud-cash");
  const hpFill = document.getElementById("hp-fill");
  const hpText = document.getElementById("hp-text");
  const armorFill = document.getElementById("armor-fill");
  const armorText = document.getElementById("armor-text");
  const xpFill = document.getElementById("xp-fill");
  const xpText = document.getElementById("xp-text");
  const lvlNum = document.getElementById("lvl-num");
  const hudMedkits = document.getElementById("hud-medkits");
  const hudDrone = document.getElementById("hud-drone");
  const hudPerk = document.getElementById("hud-perk");
  const weaponSlotsEl = document.getElementById("weapon-slots");
  const activeWeaponNameEl = document.getElementById("active-weapon-name");
  const ammoMagEl = document.getElementById("ammo-mag");
  const ammoReserveEl = document.getElementById("ammo-reserve");
  const reloadHintEl = document.getElementById("reload-hint");
  const statPointsBadge = document.getElementById("stat-points-badge");
  const bossBarWrap = document.getElementById("boss-bar-wrap");
  const bossNameEl = document.getElementById("boss-name");
  const bossFillEl = document.getElementById("boss-fill");
  const toastFeed = document.getElementById("toast-feed");

  const startScreen = document.getElementById("start-screen");
  const perkGrid = document.getElementById("perk-grid");
  const gameoverScreen = document.getElementById("gameover-screen");
  const gameoverStats = document.getElementById("gameover-stats");
  const shopDialog = document.getElementById("shop-dialog");
  const shopBody = document.getElementById("shop-body");
  const shopCash = document.getElementById("shop-cash");
  const shopPoints = document.getElementById("shop-points");

  const btnShop = document.getElementById("btn-shop");
  const btnCloseShop = document.getElementById("btn-close-shop");
  const btnBlood = document.getElementById("btn-blood");
  const btnNvg = document.getElementById("btn-nvg");
  const btnMute = document.getElementById("btn-mute");
  const btnStart = document.getElementById("btn-start");
  const btnRestart = document.getElementById("btn-restart");

  let selectedPerkId = "vampire";
  let shopTab = "weapons";
  let bloodMode = "green"; // "green" or "red"
  let lightMode = "flashlight"; // "flashlight" or "nvg"
  let running = false;
  let paused = false;

  const keys = Object.create(null);
  const mouse = { x: 0, y: 0, worldX: 0, worldY: 0, down: false };

  let state = null;
  let lastTime = 0;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    lightCanvas.width = canvas.width;
    lightCanvas.height = canvas.height;
  }
  window.addEventListener("resize", resize);
  resize();

  function toast(msg, kind = "") {
    const el = document.createElement("div");
    el.className = "toast " + kind;
    el.textContent = msg;
    toastFeed.appendChild(el);
    setTimeout(() => el.remove(), 2650);
  }

  function getWeaponDef(id) {
    return DATA.weapons.find((w) => w.id === id);
  }

  function buildArena() {
    const walls = [
      // Outer boundary walls
      { x: 0, y: 0, w: WORLD_W, h: 48, cracked: false },
      { x: 0, y: WORLD_H - 48, w: WORLD_W, h: 48, cracked: false },
      { x: 0, y: 0, w: 48, h: WORLD_H, cracked: false },
      { x: WORLD_W - 48, y: 0, w: 48, h: WORLD_H, cracked: false },

      // Industrial bunkers & choke points
      { x: 420, y: 310, w: 280, h: 44, cracked: false },
      { x: 420, y: 310, w: 44, h: 220, cracked: false },
      { x: 1480, y: 310, w: 280, h: 44, cracked: false },
      { x: 1716, y: 310, w: 44, h: 220, cracked: false },

      { x: 420, y: 1210, w: 280, h: 44, cracked: false },
      { x: 420, y: 1030, w: 44, h: 224, cracked: false },
      { x: 1480, y: 1210, w: 280, h: 44, cracked: false },
      { x: 1716, y: 1030, w: 44, h: 224, cracked: false },

      // Center pillars
      { x: 930, y: 650, w: 68, h: 68, cracked: false },
      { x: 1200, y: 650, w: 68, h: 68, cracked: false },
      { x: 930, y: 890, w: 68, h: 68, cracked: false },
      { x: 1200, y: 890, w: 68, h: 68, cracked: false },

      // Secret room 1 (top-left nook) with destructible cracked wall!
      { x: 48, y: 240, w: 180, h: 36, cracked: false },
      { x: 228, y: 48, w: 36, h: 120, cracked: false },
      { x: 228, y: 168, w: 36, h: 108, cracked: true, hp: 160, maxHp: 160 },

      // Secret room 2 (bottom-right nook) with destructible cracked wall!
      { x: WORLD_W - 264, y: WORLD_H - 276, w: 216, h: 36, cracked: false },
      { x: WORLD_W - 264, y: WORLD_H - 160, w: 36, h: 112, cracked: false },
      { x: WORLD_W - 264, y: WORLD_H - 240, w: 36, h: 80, cracked: true, hp: 160, maxHp: 160 }
    ];

    const crates = [];
    const crateSpots = [
      [530, 420], [585, 420], [1620, 420], [1565, 420],
      [530, 1140], [1620, 1140], [1100, 480], [1100, 1120],
      [780, 800], [1420, 800], [135, 130], [180, 165],
      [WORLD_W - 140, WORLD_H - 135], [WORLD_W - 185, WORLD_H - 160]
    ];
    for (const [cx, cy] of crateSpots) {
      const secretLoot = (cx < 230 && cy < 240) || (cx > WORLD_W - 260 && cy > WORLD_H - 260);
      crates.push({ x: cx, y: cy, r: 19, hp: 45, maxHp: 45, secretLoot });
    }

    const barrels = [
      [740, 460], [1460, 460], [740, 1140], [1460, 1140],
      [1100, 620], [1100, 980], [310, 220], [WORLD_W - 310, WORLD_H - 205],
      [860, 790], [1340, 790]
    ].map(([bx, by]) => ({ x: bx, y: by, r: 15, hp: 30, exploded: false }));

    const beacons = [
      { x: 460, y: 350, color: "#ef4444", phase: 0 },
      { x: 1710, y: 350, color: "#f59e0b", phase: 1.5 },
      { x: 460, y: 1210, color: "#f59e0b", phase: 3.1 },
      { x: 1710, y: 1210, color: "#ef4444", phase: 4.2 },
      { x: 1100, y: 800, color: "#22d3ee", phase: 0.7 }
    ];

    return { walls, crates, barrels, beacons };
  }

  function initState() {
    dctx.clearRect(0, 0, WORLD_W, WORLD_H);
    const arena = buildArena();

    // Starting loadout: Slots 1, 2, 3 unlocked so player immediately feels distinct mechanics
    const ownedWeapons = {
      nail_gun: true,
      mossberg_500: true,
      akm_rifle: true
    };
    const slotWeapons = {
      1: "nail_gun",
      2: "mossberg_500",
      3: "akm_rifle",
      4: null,
      5: null
    };
    const magAmmo = {};
    for (const w of DATA.weapons) magAmmo[w.id] = w.magSize;

    lightMode = selectedPerkId === "night_vision" ? "nvg" : "flashlight";
    btnNvg.textContent = lightMode === "nvg" ? "[F] NVG: ĮJ." : "[F] ŽIBINTUVĖLIS";

    state = {
      time: 0,
      wave: 1,
      waveTimer: 2.0,
      toSpawn: 14,
      spawnCd: 0.4,
      kills: 0,
      cash: 350,
      shake: 0,
      camera: { x: WORLD_W / 2, y: WORLD_H / 2 },
      player: {
        x: WORLD_W / 2,
        y: WORLD_H / 2,
        r: 15,
        angle: 0,
        hp: 120,
        maxHp: 120,
        armor: 60,
        maxArmor: 100,
        armorAbsorption: 0.5,
        armorId: "green_armor",
        xp: 0,
        level: 1,
        nextXp: 120,
        statPoints: 0,
        stats: { health: 10, strength: 10, speed: 10, accuracy: 10, intelligence: 10 },
        perk: selectedPerkId,
        implants: {},
        extraLifeUsed: false,
        medkits: 2,
        activeSlot: 3,
        slotWeapons,
        ownedWeapons,
        magAmmo,
        reserveAmmo: {
          infinite: 9999,
          pistol: 90,
          shells: 36,
          rifle: 210,
          rockets: 0,
          energy: 0,
          fuel: 0
        },
        fireCd: 0,
        reloadTimer: 0,
        muzzleFlash: 0,
        muzzleColor: "#ffca28",
        muzzleRadius: 200,
        hurtFlash: 0,
        drone: null
      },
      walls: arena.walls,
      crates: arena.crates,
      barrels: arena.barrels,
      beacons: arena.beacons,
      enemies: [],
      bullets: [],
      enemyBullets: [],
      particles: [],
      pickups: [],
      lightPulses: []
    };

    renderWeaponSlots();
    updateHud();
    toast("1 BANGA ARTĖJA — LAIKYK POZICIJĄ!", "danger");
  }

  // --- Geometry & Collision Helpers ---
  function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }

  function resolveCircleRect(ent, rect) {
    const cx = clamp(ent.x, rect.x, rect.x + rect.w);
    const cy = clamp(ent.y, rect.y, rect.y + rect.h);
    const dx = ent.x - cx;
    const dy = ent.y - cy;
    const distSq = dx * dx + dy * dy;
    if (distSq < ent.r * ent.r) {
      const dist = Math.sqrt(distSq) || 0.001;
      const overlap = ent.r - dist;
      ent.x += (dx / dist) * overlap;
      ent.y += (dy / dist) * overlap;
      return true;
    }
    return false;
  }

  function pointInRect(px, py, rect) {
    return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
  }

  // --- Persistent Decals (Blood, Corpses, Scorch Marks, Shell Casings) ---
  function getBloodPalette() {
    return bloodMode === "green"
      ? ["#14532d", "#16a34a", "#22c55e", "#4ade80"]
      : ["#450a0a", "#991b1b", "#dc2626", "#b91c1c"];
  }

  function paintBloodSplatter(x, y, count, scale = 1) {
    const pal = getBloodPalette();
    dctx.save();
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * 28 * scale;
      const r = (2 + Math.random() * 6.5) * scale;
      dctx.fillStyle = pal[Math.floor(Math.random() * pal.length)];
      dctx.globalAlpha = 0.52 + Math.random() * 0.35;
      dctx.beginPath();
      dctx.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, r, r * (0.55 + Math.random() * 0.5), a, 0, Math.PI * 2);
      dctx.fill();
    }
    dctx.restore();
  }

  function paintCorpse(enemy) {
    paintBloodSplatter(enemy.x, enemy.y, enemy.isBoss ? 22 : 10, enemy.isBoss ? 2.1 : 1.05);
    dctx.save();
    dctx.translate(enemy.x, enemy.y);
    dctx.rotate(enemy.angle + (Math.random() - 0.5) * 0.6);
    dctx.globalAlpha = 0.78;
    // Fallen dark body silhouette
    dctx.fillStyle = "#181d18";
    dctx.beginPath();
    dctx.ellipse(0, 0, enemy.r * 1.15, enemy.r * 0.72, 0, 0, Math.PI * 2);
    dctx.fill();
    // Faded tier chitin
    dctx.fillStyle = enemy.tier.body;
    dctx.globalAlpha = 0.45;
    dctx.beginPath();
    dctx.ellipse(-2, 0, enemy.r * 0.8, enemy.r * 0.5, 0, 0, Math.PI * 2);
    dctx.fill();
    // Sprawled limbs
    dctx.strokeStyle = "#121612";
    dctx.lineWidth = enemy.r > 22 ? 4 : 2;
    for (let i = 0; i < 4; i++) {
      const la = (i / 4) * Math.PI * 2 + 0.4;
      dctx.beginPath();
      dctx.moveTo(0, 0);
      dctx.lineTo(Math.cos(la) * enemy.r * 1.45, Math.sin(la) * enemy.r * 1.2);
      dctx.stroke();
    }
    dctx.restore();
  }

  function paintScorch(x, y, radius) {
    dctx.save();
    const g = dctx.createRadialGradient(x, y, 4, x, y, radius * 0.9);
    g.addColorStop(0, "rgba(8, 8, 8, 0.85)");
    g.addColorStop(0.55, "rgba(24, 16, 12, 0.48)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    dctx.fillStyle = g;
    dctx.beginPath();
    dctx.arc(x, y, radius * 0.9, 0, Math.PI * 2);
    dctx.fill();
    dctx.restore();
  }

  function paintShellCasing(x, y, angle) {
    dctx.save();
    dctx.translate(x, y);
    dctx.rotate(angle);
    dctx.fillStyle = "rgba(217, 179, 78, 0.72)";
    dctx.fillRect(-2.2, -1, 4.4, 2);
    dctx.restore();
  }

  // --- Explosions & Particles ---
  function spawnParticles(x, y, color, count, speed, life = 0.45, size = 3) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.3 + Math.random() * 0.85);
      state.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: life * (0.6 + Math.random() * 0.6), maxLife: life,
        color, size: size * (0.6 + Math.random() * 0.8)
      });
    }
  }

  function triggerExplosion(x, y, radius, damage, fromPlayer = true) {
    SFX.playExplosion();
    state.shake = Math.max(state.shake, Math.min(20, radius * 0.11));
    paintScorch(x, y, radius);
    state.lightPulses.push({ x, y, r: radius * 2.2, color: "#ff7b00", life: 0.28, maxLife: 0.28 });
    spawnParticles(x, y, "#ff9100", 26, 260, 0.55, 6);
    spawnParticles(x, y, "#ffd54f", 16, 190, 0.35, 4);
    spawnParticles(x, y, "#52525b", 14, 120, 0.75, 8);

    // Damage enemies
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      const d = Math.hypot(e.x - x, e.y - y);
      if (d <= radius + e.r) {
        const falloff = 1 - Math.max(0, d - e.r) / (radius * 1.15);
        const kb = 280 * falloff;
        const ang = Math.atan2(e.y - y, e.x - x);
        e.vx += Math.cos(ang) * kb;
        e.vy += Math.sin(ang) * kb;
        damageEnemy(e, damage * Math.max(0.3, falloff), "explosive");
      }
    }

    // Break cracked walls!
    for (let i = state.walls.length - 1; i >= 0; i--) {
      const w = state.walls[i];
      if (!w.cracked) continue;
      const cx = clamp(x, w.x, w.x + w.w);
      const cy = clamp(y, w.y, w.y + w.h);
      if (Math.hypot(x - cx, y - cy) <= radius) {
        w.hp -= damage;
        if (w.hp <= 0) {
          spawnParticles(w.x + w.w / 2, w.y + w.h / 2, "#94a3b8", 24, 210, 0.65, 5);
          state.walls.splice(i, 1);
          toast("SLAPTA SIENA SUSPROGDINTA! Rask slaptą grobį!", "info");
        }
      }
    }

    // Damage crates
    for (let i = state.crates.length - 1; i >= 0; i--) {
      const c = state.crates[i];
      if (Math.hypot(c.x - x, c.y - y) <= radius + c.r) {
        damageCrate(i, damage);
      }
    }

    // Chain-react barrels
    for (const b of state.barrels) {
      if (!b.exploded && Math.hypot(b.x - x, b.y - y) <= radius + b.r) {
        b.exploded = true;
        setTimeout(() => {
          if (state) triggerExplosion(b.x, b.y, 165, 220, true);
        }, 70);
      }
    }

    // Self-damage or enemy rocket damage to player
    const pd = Math.hypot(state.player.x - x, state.player.y - y);
    if (pd <= radius + state.player.r) {
      const mult = fromPlayer ? 0.28 : 0.65;
      damagePlayer(damage * mult * (1 - pd / (radius + state.player.r + 10)));
    }
  }

  // --- Player Stats & Damage ---
  function getPlayerSpeed() {
    const p = state.player;
    let spd = 195 + (p.stats.speed - 10) * 4.5;
    if (p.implants.imp_speed) spd *= 1.22;
    const arm = DATA.armors.find((a) => a.id === p.armorId);
    if (arm && p.armor > 0) spd *= (1 - arm.speedPenalty);
    return spd;
  }

  function damagePlayer(amount) {
    if (amount <= 0) return;
    const p = state.player;
    let remaining = amount;
    if (p.armor > 0) {
      const absorbed = Math.min(p.armor, remaining * p.armorAbsorption);
      p.armor = Math.max(0, p.armor - absorbed);
      remaining -= absorbed;
    }
    p.hp -= remaining;
    p.hurtFlash = 0.25;
    SFX.playPlayerHurt();
    state.shake = Math.max(state.shake, 7);

    if (p.hp <= 0) {
      // Emergency Phase Implant (Extra Life)
      if (p.implants.imp_extra_life && !p.extraLifeUsed) {
        p.extraLifeUsed = true;
        p.hp = Math.round(p.maxHp * 0.6);
        p.x = WORLD_W / 2;
        p.y = WORLD_H / 2;
        spawnParticles(p.x, p.y, "#22d3ee", 32, 240, 0.7, 5);
        toast("EMERGENCY PHASE IMPLANT: TELEPORTUOTA Į SAUGIĄ VIETĄ!", "info");
        return;
      }
      p.hp = 0;
      endGame();
    }
  }

  function grantXp(amount) {
    const p = state.player;
    const mult = p.perk === "analyst" ? 1.35 : 1.0;
    p.xp += Math.round(amount * mult);
    while (p.xp >= p.nextXp) {
      p.xp -= p.nextXp;
      p.level += 1;
      p.statPoints += 3;
      p.maxHp += 10;
      p.hp = Math.min(p.maxHp, p.hp + 25);
      p.nextXp = Math.floor(120 * Math.pow(p.level, 1.42));
      SFX.playLevelUp();
      toast(`LYGIS ${p.level}! (+3 RPG taškai — spausk [B])`, "info");
    }
  }

  function grantCash(amount) {
    const mult = state.player.perk === "economist" ? 1.4 : 1.0;
    state.cash += Math.round(amount * mult);
  }

  // --- Enemy Spawning & Combat ---
  function pickTierForWave(wave) {
    const r = Math.random();
    if (wave <= 1) return "green";
    if (wave === 2) return r < 0.75 ? "green" : "yellow";
    if (wave === 3) return r < 0.45 ? "green" : r < 0.88 ? "yellow" : "red";
    if (wave <= 5) return r < 0.25 ? "green" : r < 0.62 ? "yellow" : r < 0.92 ? "red" : "blue";
    return r < 0.14 ? "green" : r < 0.42 ? "yellow" : r < 0.78 ? "red" : "blue";
  }

  function pickArchetypeForWave(wave) {
    const r = Math.random();
    if (wave === 1) return r < 0.72 ? "mutant_frog" : "biped_raptor";
    if (wave === 2) return r < 0.45 ? "mutant_frog" : r < 0.75 ? "biped_raptor" : "giant_spider";
    if (wave === 3) return r < 0.34 ? "mutant_frog" : r < 0.56 ? "biped_raptor" : r < 0.8 ? "giant_spider" : "armed_biped";
    return r < 0.26 ? "mutant_frog" : r < 0.46 ? "biped_raptor" : r < 0.68 ? "giant_spider" : r < 0.86 ? "armed_biped" : "alien_rhino";
  }

  function spawnEnemy(archetypeId, tierId, isBoss = false) {
    const arch = DATA.monsters[archetypeId];
    const tier = DATA.colorTiers[tierId];
    const p = state.player;

    // Pick spawn point off-screen or near arena perimeter
    let x = 0, y = 0;
    for (let tries = 0; tries < 20; tries++) {
      const edge = Math.floor(Math.random() * 4);
      if (edge === 0) { x = 100 + Math.random() * (WORLD_W - 200); y = 90; }
      else if (edge === 1) { x = 100 + Math.random() * (WORLD_W - 200); y = WORLD_H - 90; }
      else if (edge === 2) { x = 90; y = 100 + Math.random() * (WORLD_H - 200); }
      else { x = WORLD_W - 90; y = 100 + Math.random() * (WORLD_H - 200); }
      if (Math.hypot(x - p.x, y - p.y) > 460) break;
    }

    const waveScale = 1 + (state.wave - 1) * 0.14;
    const bossMult = isBoss ? 4.2 : 1.0;
    const hp = Math.round(arch.baseHp * tier.hpMult * waveScale * bossMult);
    state.enemies.push({
      id: archetypeId,
      name: isBoss ? `BOSS: ${tier.label.toUpperCase()} ${arch.name.toUpperCase()}` : `${tier.label} ${arch.name}`,
      role: arch.role,
      tier,
      isBoss,
      x, y,
      vx: 0, vy: 0,
      r: isBoss ? arch.radius * 1.45 : arch.radius,
      hp, maxHp: hp,
      speed: arch.baseSpeed * tier.speedMult * (isBoss ? 0.92 : 1),
      damage: arch.baseDamage * tier.dmgMult * (isBoss ? 1.4 : 1),
      armor: Math.min(0.75, tier.armor + (arch.armorBonus || 0)),
      attackRange: arch.attackRange,
      attackCd: arch.attackCd,
      atkTimer: Math.random() * 0.6,
      preferredRange: arch.preferredRange || 0,
      xp: Math.round(arch.baseXp * tier.xpMult * (isBoss ? 5 : 1)),
      cash: Math.round(arch.baseCash * tier.cashMult * (isBoss ? 6 : 1)),
      angle: 0,
      walkPhase: Math.random() * 10,
      zigPhase: Math.random() * 10,
      burnTimer: 0,
      burnDps: 0,
      hitFlash: 0
    });
  }

  function damageEnemy(e, rawDamage, damageType) {
    if (e.hp <= 0) return;
    let armor = e.armor;
    // Rhino armor breaks below 50% HP!
    if (e.id === "alien_rhino" && e.hp < e.maxHp * 0.5) armor *= 0.35;
    if (damageType === "energy") armor *= 0.35;
    if (damageType === "explosive" || damageType === "magma") armor *= 0.5;

    const dmg = Math.max(1, rawDamage * (1 - armor));
    e.hp -= dmg;
    e.hitFlash = 0.08;
    SFX.playHit();
    paintBloodSplatter(e.x, e.y, 2, 0.65);

    if (e.hp <= 0) {
      const idx = state.enemies.indexOf(e);
      if (idx !== -1) state.enemies.splice(idx, 1);
      state.kills += 1;
      SFX.playKill();
      paintCorpse(e);
      spawnParticles(e.x, e.y, getBloodPalette()[2], e.isBoss ? 30 : 11, 180, 0.45, e.isBoss ? 5 : 3);
      grantXp(e.xp);

      if (state.player.perk === "vampire") {
        state.player.hp = Math.min(state.player.maxHp, state.player.hp + 3);
      }

      // Drop loot
      if (Math.random() < 0.72 || e.isBoss) {
        state.pickups.push({ x: e.x, y: e.y, kind: "cash", amount: e.cash, life: 28 });
      }
      if (Math.random() < 0.14 || e.isBoss) {
        const kinds = ["ammo_shells", "ammo_rifle", "ammo_energy", "medkit"];
        const kind = kinds[Math.floor(Math.random() * kinds.length)];
        state.pickups.push({ x: e.x + (Math.random() - 0.5) * 26, y: e.y + (Math.random() - 0.5) * 26, kind, amount: 1, life: 32 });
      }
      if (e.isBoss) {
        toast(`${e.name} SUNAIKINTAS! (+$${e.cash * 2})`, "info");
        grantCash(e.cash * 2);
      }
    }
  }

  function damageCrate(index, dmg) {
    const c = state.crates[index];
    c.hp -= dmg;
    spawnParticles(c.x, c.y, "#a16207", 5, 110, 0.3, 3);
    if (c.hp <= 0) {
      state.crates.splice(index, 1);
      spawnParticles(c.x, c.y, "#ca8a04", 14, 170, 0.45, 4);
      const bonus = c.secretLoot ? 3 : 1;
      state.pickups.push({ x: c.x, y: c.y, kind: "cash", amount: 75 * bonus, life: 45 });
      if (c.secretLoot) {
        state.pickups.push({ x: c.x + 18, y: c.y - 10, kind: "medkit", amount: 1, life: 45 });
        state.pickups.push({ x: c.x - 16, y: c.y + 12, kind: "ammo_rockets", amount: 1, life: 45 });
      } else {
        const drop = Math.random() < 0.45 ? "medkit" : Math.random() < 0.75 ? "ammo_rifle" : "ammo_shells";
        state.pickups.push({ x: c.x + 12, y: c.y, kind: drop, amount: 1, life: 40 });
      }
    }
  }

  // --- Weapons & Firing ---
  function getActiveWeapon() {
    const id = state.player.slotWeapons[state.player.activeSlot];
    return id ? getWeaponDef(id) : null;
  }

  function switchSlot(slot) {
    if (!state || !state.player.slotWeapons[slot]) return;
    if (state.player.activeSlot !== slot) {
      state.player.activeSlot = slot;
      state.player.reloadTimer = 0;
      renderWeaponSlots();
    }
  }

  function startReload() {
    const p = state.player;
    const w = getActiveWeapon();
    if (!w || p.reloadTimer > 0) return;
    if (p.magAmmo[w.id] >= w.magSize) return;
    if (!w.infiniteAmmo && p.reserveAmmo[w.ammoType] <= 0) return;
    p.reloadTimer = w.reloadSec;
    SFX.playReload();
  }

  function fireActiveWeapon() {
    const p = state.player;
    const w = getActiveWeapon();
    if (!w || p.fireCd > 0 || p.reloadTimer > 0) return;

    if (p.magAmmo[w.id] <= 0) {
      if (w.infiniteAmmo || p.reserveAmmo[w.ammoType] > 0) {
        startReload();
      } else {
        SFX.playEmpty();
        p.fireCd = 0.25;
        toast("Nėra šovinių! Perjunk ginklą [1-5] arba pirk [B]", "danger");
      }
      return;
    }

    p.magAmmo[w.id] -= 1;
    p.fireCd = 60 / w.fireRateRpm;
    p.muzzleFlash = 0.065;
    p.muzzleColor = w.color;
    p.muzzleRadius = w.muzzleLightRadius;
    SFX.playWeapon(w.sfxProfile);

    // Spread reduced by Accuracy stat & Neural Implant
    let spreadFactor = Math.max(0.28, 1 - (p.stats.accuracy - 10) * 0.035);
    if (p.implants.imp_accuracy) spreadFactor *= 0.6;
    const critChance = 0.05 + (p.stats.accuracy - 10) * 0.015 + (p.implants.imp_accuracy ? 0.15 : 0);

    const gunTipX = p.x + Math.cos(p.angle) * 24;
    const gunTipY = p.y + Math.sin(p.angle) * 24;

    if (w.category === "shotgun" || w.category === "assault_rifle" || w.category === "minigun" || w.category === "pistol") {
      const ejectAngle = p.angle + Math.PI * 0.5 + (Math.random() - 0.5) * 0.5;
      paintShellCasing(p.x + Math.cos(ejectAngle) * (10 + Math.random() * 14), p.y + Math.sin(ejectAngle) * (10 + Math.random() * 14), Math.random() * Math.PI);
    }

    state.shake = Math.max(state.shake, w.category === "shotgun" ? 5.5 : w.category === "rocket_launcher" ? 7 : w.category === "minigun" ? 2.4 : 1.4);

    for (let i = 0; i < w.pellets; i++) {
      const spreadRad = ((w.spreadDeg * spreadFactor) * Math.PI) / 180;
      const a = p.angle + (Math.random() - 0.5) * spreadRad;
      const isCrit = Math.random() < critChance;
      const life = w.category === "flame" ? 0.42 : w.category === "shotgun" ? 0.48 : 1.35;
      state.bullets.push({
        x: gunTipX, y: gunTipY,
        vx: Math.cos(a) * w.projectileSpeed,
        vy: Math.sin(a) * w.projectileSpeed,
        angle: a,
        damage: w.damage * (isCrit ? 1.65 : 1.0),
        damageType: w.damageType,
        category: w.category,
        pierceLeft: w.pierceCount,
        splashRadius: w.splashRadius,
        knockback: w.knockback,
        color: w.color,
        life, maxLife: life,
        hitIds: new Set()
      });
    }

    if (p.magAmmo[w.id] === 0 && (w.infiniteAmmo || p.reserveAmmo[w.ammoType] > 0)) {
      startReload();
    }
  }

  // --- Update Loop ---
  function update(dt) {
    if (!running || paused || !state) return;
    const p = state.player;
    state.time += dt;

    // Passive HP regen (Self-Treatment + Nano-Repair Implant)
    let regen = 0;
    if (p.perk === "self_treatment") regen += 4.0;
    if (p.implants.imp_regen) regen += 5.0;
    if (regen > 0 && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + regen * dt);

    // Movement
    let mx = 0, my = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) my -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) my += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) mx -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) mx += 1;
    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      const spd = getPlayerSpeed();
      p.x += (mx / len) * spd * dt;
      p.y += (my / len) * spd * dt;
    }
    for (const w of state.walls) resolveCircleRect(p, w);
    p.x = clamp(p.x, 60, WORLD_W - 60);
    p.y = clamp(p.y, 60, WORLD_H - 60);

    // Camera with look-ahead toward mouse
    mouse.worldX = state.camera.x - canvas.width / 2 + mouse.x;
    mouse.worldY = state.camera.y - canvas.height / 2 + mouse.y;
    p.angle = Math.atan2(mouse.worldY - p.y, mouse.worldX - p.x);

    const lookX = clamp((mouse.worldX - p.x) * 0.16, -110, 110);
    const lookY = clamp((mouse.worldY - p.y) * 0.16, -90, 90);
    const targetCamX = clamp(p.x + lookX, canvas.width / 2, Math.max(canvas.width / 2, WORLD_W - canvas.width / 2));
    const targetCamY = clamp(p.y + lookY, canvas.height / 2, Math.max(canvas.height / 2, WORLD_H - canvas.height / 2));
    state.camera.x += (targetCamX - state.camera.x) * Math.min(1, dt * 8);
    state.camera.y += (targetCamY - state.camera.y) * Math.min(1, dt * 8);

    // Reloading & firing
    if (p.fireCd > 0) p.fireCd -= dt;
    if (p.muzzleFlash > 0) p.muzzleFlash -= dt;
    if (p.hurtFlash > 0) p.hurtFlash -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 32);

    if (p.reloadTimer > 0) {
      p.reloadTimer -= dt;
      if (p.reloadTimer <= 0) {
        const w = getActiveWeapon();
        if (w) {
          if (w.infiniteAmmo) {
            p.magAmmo[w.id] = w.magSize;
          } else {
            const need = w.magSize - p.magAmmo[w.id];
            const take = Math.min(need, p.reserveAmmo[w.ammoType]);
            p.magAmmo[w.id] += take;
            p.reserveAmmo[w.ammoType] -= take;
          }
        }
      }
    }

    if (mouse.down) fireActiveWeapon();

    // Autonomous Combat Drone
    if (p.drone) {
      const d = p.drone;
      d.orbitAngle = (d.orbitAngle || 0) + dt * 2.2;
      const tx = p.x + Math.cos(d.orbitAngle) * 44;
      const ty = p.y + Math.sin(d.orbitAngle) * 44;
      d.x += (tx - d.x) * Math.min(1, dt * 10);
      d.y += (ty - d.y) * Math.min(1, dt * 10);
      d.fireCd = (d.fireCd || 0) - dt;
      if (d.fireCd <= 0 && state.enemies.length > 0) {
        let best = null, bestDist = d.range;
        for (const e of state.enemies) {
          const dist = Math.hypot(e.x - d.x, e.y - d.y);
          if (dist < bestDist) { bestDist = dist; best = e; }
        }
        if (best) {
          const a = Math.atan2(best.y - d.y, best.x - d.x);
          d.angle = a;
          d.fireCd = 60 / d.fireRateRpm;
          const intMult = 1 + (p.stats.intelligence - 10) * 0.025;
          state.bullets.push({
            x: d.x, y: d.y, vx: Math.cos(a) * 1100, vy: Math.sin(a) * 1100, angle: a,
            damage: d.damage * intMult, damageType: "energy", category: "plasma",
            pierceLeft: 0, splashRadius: 0, knockback: 20, color: d.color,
            life: 0.7, maxLife: 0.7, hitIds: new Set()
          });
        }
      }
    }

    // Wave Spawner
    if (state.toSpawn > 0) {
      state.spawnCd -= dt;
      if (state.spawnCd <= 0 && state.enemies.length < 110) {
        spawnEnemy(pickArchetypeForWave(state.wave), pickTierForWave(state.wave), false);
        state.toSpawn -= 1;
        state.spawnCd = Math.max(0.14, 0.72 - state.wave * 0.045);
      }
    } else if (state.enemies.length === 0) {
      state.waveTimer -= dt;
      if (state.waveTimer <= 0) {
        state.wave += 1;
        state.toSpawn = 12 + state.wave * 6;
        state.waveTimer = 2.6;
        toast(`BANGA ${state.wave} PRASIDEDA!`, "danger");
        // Every 3rd wave spawns a Boss Champion!
        if (state.wave % 3 === 0) {
          const bossTier = state.wave >= 6 ? "blue" : "red";
          spawnEnemy("alien_rhino", bossTier, true);
          toast("DĖMESIO: ŠARVUOTAS BOSAS AREENOJE!", "danger");
        }
      }
    }

    // Player Bullets
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;

      if (b.category === "rocket_launcher" && Math.random() < 0.65) {
        state.particles.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, life: 0.35, maxLife: 0.35, color: "#cbd5e1", size: 4.5 });
      }

      let remove = b.life <= 0 || b.x < 0 || b.x > WORLD_W || b.y < 0 || b.y > WORLD_H;

      // Wall hit
      if (!remove) {
        for (const w of state.walls) {
          if (pointInRect(b.x, b.y, w)) {
            if (b.splashRadius > 0) triggerExplosion(b.x, b.y, b.splashRadius, b.damage, true);
            else spawnParticles(b.x, b.y, b.color, 4, 110, 0.2, 2.2);
            remove = true;
            break;
          }
        }
      }

      // Barrel hit
      if (!remove) {
        for (const bar of state.barrels) {
          if (!bar.exploded && Math.hypot(b.x - bar.x, b.y - bar.y) <= bar.r + 5) {
            bar.hp -= b.damage;
            if (bar.hp <= 0) {
              bar.exploded = true;
              triggerExplosion(bar.x, bar.y, 175, 240, true);
            }
            if (b.splashRadius > 0) triggerExplosion(b.x, b.y, b.splashRadius, b.damage, true);
            remove = true;
            break;
          }
        }
      }

      // Crate hit
      if (!remove) {
        for (let ci = state.crates.length - 1; ci >= 0; ci--) {
          const c = state.crates[ci];
          if (Math.hypot(b.x - c.x, b.y - c.y) <= c.r + 4) {
            if (b.splashRadius > 0) triggerExplosion(b.x, b.y, b.splashRadius, b.damage, true);
            else damageCrate(ci, b.damage);
            remove = true;
            break;
          }
        }
      }

      // Enemy hit
      if (!remove) {
        for (let ei = state.enemies.length - 1; ei >= 0; ei--) {
          const e = state.enemies[ei];
          if (b.hitIds.has(e)) continue;
          if (Math.hypot(b.x - e.x, b.y - e.y) <= e.r + (b.category === "flame" ? 16 : 5)) {
            b.hitIds.add(e);
            if (b.splashRadius > 0 && (b.category === "rocket_launcher" || b.category === "plasma" || b.category === "magma")) {
              if (b.category === "rocket_launcher") {
                triggerExplosion(b.x, b.y, b.splashRadius, b.damage, true);
                remove = true;
                break;
              } else {
                // Plasma / Magma mini splash
                state.lightPulses.push({ x: b.x, y: b.y, r: b.splashRadius * 2, color: b.color, life: 0.14, maxLife: 0.14 });
                spawnParticles(b.x, b.y, b.color, 9, 140, 0.25, 3.5);
                for (let j = state.enemies.length - 1; j >= 0; j--) {
                  const oe = state.enemies[j];
                  if (Math.hypot(oe.x - b.x, oe.y - b.y) <= b.splashRadius + oe.r) {
                    damageEnemy(oe, b.damage * (oe === e ? 1 : 0.55), b.damageType);
                    if (b.category === "magma") { oe.burnTimer = 3.0; oe.burnDps = 22; }
                  }
                }
              }
            } else {
              e.vx += Math.cos(b.angle) * b.knockback;
              e.vy += Math.sin(b.angle) * b.knockback;
              if (b.category === "flame") { e.burnTimer = 3.2; e.burnDps = 18; }
              damageEnemy(e, b.damage, b.damageType);
            }

            if (b.pierceLeft > 0) b.pierceLeft -= 1;
            else { remove = true; break; }
          }
        }
      }

      if (remove) state.bullets.splice(i, 1);
    }

    // Remove exploded barrels
    state.barrels = state.barrels.filter((b) => !b.exploded);

    // Enemy Projectiles
    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const eb = state.enemyBullets[i];
      eb.x += eb.vx * dt;
      eb.y += eb.vy * dt;
      eb.life -= dt;
      let hit = eb.life <= 0;
      if (!hit) {
        for (const w of state.walls) {
          if (pointInRect(eb.x, eb.y, w)) { hit = true; break; }
        }
      }
      if (!hit && Math.hypot(eb.x - p.x, eb.y - p.y) <= p.r + eb.r) {
        if (eb.kind === "rocket") triggerExplosion(eb.x, eb.y, 90, eb.damage, false);
        else damagePlayer(eb.damage);
        hit = true;
      }
      if (hit) {
        spawnParticles(eb.x, eb.y, eb.color, 6, 100, 0.25, 3);
        state.enemyBullets.splice(i, 1);
      }
    }

    // Enemies AI & Flocking Separation
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.tier.regen > 0 && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.tier.regen * dt);

      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        e.hp -= e.burnDps * dt;
        if (Math.random() < 0.35) spawnParticles(e.x, e.y, "#ff6d00", 1, 40, 0.22, 3.5);
        if (e.hp <= 0) { damageEnemy(e, 1, "fire"); continue; }
      }

      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      e.angle = Math.atan2(dy, dx);
      e.walkPhase += dt * (e.speed * 0.08);
      e.zigPhase += dt * 4.2;

      // Separation force so 100+ monsters form terrifying swarming rivers instead of stacking
      let sepX = 0, sepY = 0;
      for (let j = 0; j < state.enemies.length; j++) {
        if (i === j) continue;
        const o = state.enemies[j];
        const ox = e.x - o.x;
        const oy = e.y - o.y;
        const minDist = e.r + o.r + 3;
        const dSq = ox * ox + oy * oy;
        if (dSq > 0 && dSq < minDist * minDist) {
          const d = Math.sqrt(dSq);
          const push = (minDist - d) / minDist;
          sepX += (ox / d) * push * 135;
          sepY += (oy / d) * push * 135;
        }
      }

      let moveX = dx / dist;
      let moveY = dy / dist;

      // Role-specific steering
      if (e.role === "fast_spitter") {
        const perp = Math.sin(e.zigPhase) * 0.65;
        moveX += (-dy / dist) * perp;
        moveY += (dx / dist) * perp;
      } else if (e.role === "ranged_shooter" && dist < e.preferredRange) {
        // Strafe around player at shooting distance
        moveX = (-dy / dist) * 0.7;
        moveY = (dx / dist) * 0.7;
      }

      e.vx *= Math.pow(0.05, dt);
      e.vy *= Math.pow(0.05, dt);
      e.x += (moveX * e.speed + sepX + e.vx) * dt;
      e.y += (moveY * e.speed + sepY + e.vy) * dt;

      for (const w of state.walls) resolveCircleRect(e, w);
      e.x = clamp(e.x, 58, WORLD_W - 58);
      e.y = clamp(e.y, 58, WORLD_H - 58);

      // Attacking
      e.atkTimer -= dt;
      if (e.atkTimer <= 0) {
        if (dist <= e.r + p.r + 14) {
          damagePlayer(e.damage);
          e.atkTimer = e.attackCd;
        } else if (dist <= e.attackRange && (e.role === "ranged_shooter" || e.role === "heavy_tank" || (e.role === "fast_spitter" && e.tier.tier >= 2))) {
          e.atkTimer = e.attackCd;
          const isRocket = (e.role === "ranged_shooter" || e.role === "heavy_tank") && e.tier.tier >= 3;
          const isAcid = e.role === "fast_spitter";
          const shots = isAcid ? 3 : 1;
          for (let s = 0; s < shots; s++) {
            const spread = isAcid ? (s - 1) * 0.14 : 0;
            const a = e.angle + spread;
            const spd = isRocket ? 390 : isAcid ? 440 : 420;
            state.enemyBullets.push({
              x: e.x + Math.cos(a) * e.r, y: e.y + Math.sin(a) * e.r,
              vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
              r: isRocket ? 6 : 4.5,
              damage: e.damage * (isAcid ? 0.6 : 0.85),
              kind: isRocket ? "rocket" : isAcid ? "acid" : "plasma",
              color: isRocket ? "#ff5722" : isAcid ? "#76ff03" : "#22d3ee",
              life: 1.8
            });
          }
        }
      }
    }

    // Pickups
    for (let i = state.pickups.length - 1; i >= 0; i--) {
      const pk = state.pickups[i];
      pk.life -= dt;
      if (pk.life <= 0) { state.pickups.splice(i, 1); continue; }
      const d = Math.hypot(pk.x - p.x, pk.y - p.y);
      if (d < 95) { // Magnet pull
        pk.x += ((p.x - pk.x) / (d || 1)) * 220 * dt;
        pk.y += ((p.y - pk.y) / (d || 1)) * 220 * dt;
      }
      if (d < p.r + 16) {
        SFX.playPickup();
        if (pk.kind === "cash") grantCash(pk.amount);
        else if (pk.kind === "medkit") { p.medkits += 1; toast("+1 Vaistinėlė", "info"); }
        else if (pk.kind === "ammo_shells") { p.reserveAmmo.shells += 18; toast("+18 Šratinio šovinių", "info"); }
        else if (pk.kind === "ammo_rifle") { p.reserveAmmo.rifle += 75; toast("+75 Automato šovinių", "info"); }
        else if (pk.kind === "ammo_rockets") { p.reserveAmmo.rockets += 5; toast("+5 Raketos", "info"); }
        else if (pk.kind === "ammo_energy") { p.reserveAmmo.energy += 45; toast("+45 Energijos celės", "info"); }
        state.pickups.splice(i, 1);
      }
    }

    // Particles & Light Pulses
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.92;
      pt.vy *= 0.92;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.lightPulses.length - 1; i >= 0; i--) {
      state.lightPulses[i].life -= dt;
      if (state.lightPulses[i].life <= 0) state.lightPulses.splice(i, 1);
    }

    updateHud();
  }

  // --- Rendering ---
  function drawFloor(camX, camY) {
    const startX = Math.floor(camX / TILE) * TILE;
    const startY = Math.floor(camY / TILE) * TILE;
    const endX = camX + canvas.width + TILE;
    const endY = camY + canvas.height + TILE;

    ctx.fillStyle = "#161b20";
    ctx.fillRect(camX, camY, canvas.width, canvas.height);

    ctx.strokeStyle = "#202830";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = startX; x <= endX; x += TILE) {
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
    }
    for (let y = startY; y <= endY; y += TILE) {
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
    }
    ctx.stroke();

    // Central helipad / industrial floor markings
    ctx.save();
    ctx.strokeStyle = "rgba(245, 158, 11, 0.18)";
    ctx.lineWidth = 4;
    ctx.strokeRect(860, 580, 480, 440);
    ctx.beginPath();
    ctx.arc(WORLD_W / 2, WORLD_H / 2, 110, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawWalls() {
    for (const w of state.walls) {
      // 2.5D isometric wall extrusion shadow + top face
      ctx.fillStyle = "#090c0f";
      ctx.fillRect(w.x + 8, w.y + 10, w.w, w.h);

      ctx.fillStyle = w.cracked ? "#3b322c" : "#27313b";
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = w.cracked ? "#524339" : "#374552";
      ctx.fillRect(w.x, w.y, w.w, Math.min(12, w.h));
      ctx.strokeStyle = w.cracked ? "#f59e0b" : "#141a20";
      ctx.lineWidth = w.cracked ? 2 : 1.5;
      ctx.strokeRect(w.x, w.y, w.w, w.h);

      if (w.cracked) {
        // Draw fracture lines to hint destructible secret wall
        ctx.strokeStyle = "#fbbf24";
        ctx.beginPath();
        ctx.moveTo(w.x + 6, w.y + 12);
        ctx.lineTo(w.x + w.w * 0.6, w.y + w.h * 0.45);
        ctx.lineTo(w.x + w.w * 0.3, w.y + w.h * 0.85);
        ctx.stroke();
      }
    }
  }

  function drawEnemy(e) {
    ctx.save();
    ctx.translate(e.x, e.y);

    // Contact shadow
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(3, 5, e.r * 1.05, e.r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(e.angle);

    // Animated legs/claws
    const swing = Math.sin(e.walkPhase) * 4;
    ctx.strokeStyle = "#111613";
    ctx.lineWidth = e.r > 24 ? 5 : 2.5;
    if (e.id === "giant_spider") {
      for (let s = -1; s <= 1; s += 2) {
        for (let l = 0; l < 4; l++) {
          const baseA = s * (0.45 + l * 0.42);
          const wig = (l % 2 === 0 ? swing : -swing) * 0.06;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(baseA + wig) * e.r * 1.55, Math.sin(baseA + wig) * e.r * 1.45);
          ctx.stroke();
        }
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -e.r * 0.6);
      ctx.lineTo(e.r * 0.9 + swing, -e.r * 0.85);
      ctx.moveTo(0, e.r * 0.6);
      ctx.lineTo(e.r * 0.9 - swing, e.r * 0.85);
      ctx.stroke();
    }

    // Body
    ctx.fillStyle = e.hitFlash > 0 ? "#ffffff" : e.tier.body;
    ctx.beginPath();
    if (e.id === "alien_rhino") {
      ctx.ellipse(0, 0, e.r * 1.15, e.r * 0.88, 0, 0, Math.PI * 2);
    } else if (e.id === "giant_spider") {
      ctx.ellipse(-5, 0, e.r * 0.85, e.r * 0.7, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(0, 0, e.r, 0, Math.PI * 2);
    }
    ctx.fill();

    // Armor plates / dorsal highlight
    ctx.fillStyle = e.tier.accent;
    ctx.beginPath();
    ctx.arc(e.r * 0.25, 0, e.r * 0.42, 0, Math.PI * 2);
    ctx.fill();

    if (e.id === "alien_rhino" && e.hp > e.maxHp * 0.5) {
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Glowing eyes or mounted weapon
    ctx.fillStyle = e.tier.tier >= 3 ? "#fef08a" : "#ff1744";
    ctx.beginPath();
    ctx.arc(e.r * 0.65, -4, 2.3, 0, Math.PI * 2);
    ctx.arc(e.r * 0.65, 4, 2.3, 0, Math.PI * 2);
    ctx.fill();

    if (e.id === "armed_biped") {
      ctx.fillStyle = "#475569";
      ctx.fillRect(4, e.r * 0.35, e.r * 1.05, 5);
    }

    ctx.restore();

    // Mini HP bar for injured elites/rhinos/bosses
    if (e.hp < e.maxHp && (e.maxHp >= 100 || e.isBoss)) {
      const bw = e.r * 2;
      ctx.fillStyle = "rgba(0,0,0,0.7)";
      ctx.fillRect(e.x - bw / 2, e.y - e.r - 10, bw, 4);
      ctx.fillStyle = e.tier.accent;
      ctx.fillRect(e.x - bw / 2, e.y - e.r - 10, bw * Math.max(0, e.hp / e.maxHp), 4);
    }
  }

  function drawPlayer() {
    const p = state.player;
    ctx.save();
    ctx.translate(p.x, p.y);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath();
    ctx.ellipse(3, 5, p.r * 1.1, p.r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(p.angle);

    // Armored marine shoulders
    const armorDef = DATA.armors.find((a) => a.id === p.armorId);
    ctx.fillStyle = p.armor > 0 && armorDef ? armorDef.color : "#475569";
    ctx.beginPath();
    ctx.ellipse(-2, 0, p.r * 0.9, p.r * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Weapon barrel
    const w = getActiveWeapon();
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(4, 2, w && w.category === "minigun" ? 26 : w && w.category === "rocket_launcher" ? 25 : 21, w && w.category === "minigun" ? 8 : 5);
    ctx.fillStyle = w ? w.color : "#94a3b8";
    ctx.fillRect(18, 3.5, 5, 2.5);

    // Helmet
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0ea5e9";
    ctx.fillRect(4, -4, 4, 8);

    // Muzzle flash cone
    if (p.muzzleFlash > 0) {
      ctx.fillStyle = p.muzzleColor;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.moveTo(24, 4);
      ctx.lineTo(44 + Math.random() * 14, -6);
      ctx.lineTo(44 + Math.random() * 14, 14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Combat Drone
    if (p.drone) {
      const d = p.drone;
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.arc(4, 10, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawLighting(camX, camY) {
    const p = state.player;
    lctx.globalCompositeOperation = "source-over";
    lctx.clearRect(0, 0, lightCanvas.width, lightCanvas.height);

    if (lightMode === "nvg") {
      // Tactical Green Night Vision mode
      lctx.fillStyle = "rgba(8, 52, 22, 0.24)";
      lctx.fillRect(0, 0, lightCanvas.width, lightCanvas.height);
      ctx.drawImage(lightCanvas, 0, 0);
      return;
    }

    // Dark industrial horror ambient layer
    lctx.fillStyle = "rgba(4, 7, 11, 0.80)";
    lctx.fillRect(0, 0, lightCanvas.width, lightCanvas.height);

    // Cut out dynamic light sources
    lctx.globalCompositeOperation = "destination-out";

    const px = p.x - camX;
    const py = p.y - camY;

    // Close player ambient glow
    const aura = lctx.createRadialGradient(px, py, 18, px, py, 165);
    aura.addColorStop(0, "rgba(0,0,0,1)");
    aura.addColorStop(1, "rgba(0,0,0,0)");
    lctx.fillStyle = aura;
    lctx.beginPath();
    lctx.arc(px, py, 165, 0, Math.PI * 2);
    lctx.fill();

    // Directional flashlight beam cone
    lctx.save();
    lctx.translate(px, py);
    lctx.rotate(p.angle);
    const beamLen = 520;
    const cone = lctx.createRadialGradient(0, 0, 15, 0, 0, beamLen);
    cone.addColorStop(0, "rgba(0,0,0,0.98)");
    cone.addColorStop(0.7, "rgba(0,0,0,0.75)");
    cone.addColorStop(1, "rgba(0,0,0,0)");
    lctx.fillStyle = cone;
    lctx.beginPath();
    lctx.moveTo(0, 0);
    lctx.arc(0, 0, beamLen, -0.44, 0.44);
    lctx.closePath();
    lctx.fill();
    lctx.restore();

    // Muzzle flash light
    if (p.muzzleFlash > 0) {
      const mg = lctx.createRadialGradient(px, py, 10, px, py, p.muzzleRadius);
      mg.addColorStop(0, "rgba(0,0,0,0.95)");
      mg.addColorStop(1, "rgba(0,0,0,0)");
      lctx.fillStyle = mg;
      lctx.beginPath();
      lctx.arc(px, py, p.muzzleRadius, 0, Math.PI * 2);
      lctx.fill();
    }

    // Explosion & plasma light pulses
    for (const lp of state.lightPulses) {
      const lx = lp.x - camX;
      const ly = lp.y - camY;
      const alpha = lp.life / lp.maxLife;
      const g = lctx.createRadialGradient(lx, ly, 8, lx, ly, lp.r);
      g.addColorStop(0, `rgba(0,0,0,${alpha})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      lctx.fillStyle = g;
      lctx.beginPath();
      lctx.arc(lx, ly, lp.r, 0, Math.PI * 2);
      lctx.fill();
    }

    // Glowing bullets (plasma / flame / rockets)
    for (const b of state.bullets) {
      if (b.category === "plasma" || b.category === "flame" || b.category === "rocket_launcher" || b.category === "energy" || b.category === "magma") {
        const bx = b.x - camX;
        const by = b.y - camY;
        const g = lctx.createRadialGradient(bx, by, 4, bx, by, 90);
        g.addColorStop(0, "rgba(0,0,0,0.85)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        lctx.fillStyle = g;
        lctx.beginPath();
        lctx.arc(bx, by, 90, 0, Math.PI * 2);
        lctx.fill();
      }
    }

    // Facility emergency flickering beacons
    for (const bc of state.beacons) {
      const pulse = 0.45 + 0.4 * Math.sin(state.time * 3.5 + bc.phase);
      const bx = bc.x - camX;
      const by = bc.y - camY;
      const g = lctx.createRadialGradient(bx, by, 6, bx, by, 140);
      g.addColorStop(0, `rgba(0,0,0,${pulse})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      lctx.fillStyle = g;
      lctx.beginPath();
      lctx.arc(bx, by, 140, 0, Math.PI * 2);
      lctx.fill();
    }

    ctx.drawImage(lightCanvas, 0, 0);

    // Subtle colored additive glow for muzzle & explosions
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    if (p.muzzleFlash > 0) {
      const g = ctx.createRadialGradient(px, py, 6, px, py, p.muzzleRadius * 0.7);
      g.addColorStop(0, "rgba(255, 190, 80, 0.25)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, p.muzzleRadius * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const lp of state.lightPulses) {
      const lx = lp.x - camX;
      const ly = lp.y - camY;
      ctx.globalAlpha = (lp.life / lp.maxLife) * 0.35;
      const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, lp.r * 0.65);
      g.addColorStop(0, lp.color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, lp.r * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRadar() {
    const W = radarCanvas.width;
    const H = radarCanvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const scale = 0.045;
    const p = state.player;

    rctx.clearRect(0, 0, W, H);
    rctx.fillStyle = "#031207";
    rctx.beginPath();
    rctx.arc(cx, cy, cx, 0, Math.PI * 2);
    rctx.fill();

    // Radar rings & crosshair
    rctx.strokeStyle = "rgba(34, 197, 94, 0.22)";
    rctx.lineWidth = 1;
    rctx.beginPath();
    rctx.arc(cx, cy, cx * 0.35, 0, Math.PI * 2);
    rctx.arc(cx, cy, cx * 0.7, 0, Math.PI * 2);
    rctx.moveTo(cx, 0); rctx.lineTo(cx, H);
    rctx.moveTo(0, cy); rctx.lineTo(W, cy);
    rctx.stroke();

    // Observer perk highlights crates & secret cracked walls
    if (p.perk === "observer") {
      rctx.fillStyle = "#fbbf24";
      for (const c of state.crates) {
        const rx = cx + (c.x - p.x) * scale;
        const ry = cy + (c.y - p.y) * scale;
        if (Math.hypot(rx - cx, ry - cy) < cx - 4) rctx.fillRect(rx - 1.5, ry - 1.5, 3, 3);
      }
    }

    // Enemies as red radar blips
    for (const e of state.enemies) {
      const rx = cx + (e.x - p.x) * scale;
      const ry = cy + (e.y - p.y) * scale;
      if (Math.hypot(rx - cx, ry - cy) < cx - 3) {
        rctx.fillStyle = e.isBoss ? "#facc15" : "#ef4444";
        rctx.beginPath();
        rctx.arc(rx, ry, e.isBoss ? 3.8 : 2.1, 0, Math.PI * 2);
        rctx.fill();
      }
    }

    // Player green dot
    rctx.fillStyle = "#4ade80";
    rctx.beginPath();
    rctx.arc(cx, cy, 3, 0, Math.PI * 2);
    rctx.fill();
  }

  function render() {
    if (!state) return;
    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    const camX = state.camera.x - canvas.width / 2 + shakeX;
    const camY = state.camera.y - canvas.height / 2 + shakeY;

    ctx.save();
    ctx.translate(-camX, -camY);

    // 1. Floor
    drawFloor(camX, camY);

    // 2. Persistent Blood, Corpses, Scorch Marks, Shell Casings
    ctx.drawImage(decalCanvas, 0, 0);

    // 3. Pickups
    for (const pk of state.pickups) {
      const bob = Math.sin(state.time * 5 + pk.x) * 2;
      ctx.save();
      ctx.translate(pk.x, pk.y + bob);
      ctx.fillStyle = pk.kind === "cash" ? "#22c55e" : pk.kind === "medkit" ? "#ef4444" : "#f59e0b";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.fillRect(-7, -6, 14, 12);
      ctx.strokeRect(-7, -6, 14, 12);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 9px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(pk.kind === "cash" ? "$" : pk.kind === "medkit" ? "+" : "A", 0, 3);
      ctx.restore();
    }

    // 4. Crates & Explosive Barrels
    for (const c of state.crates) {
      ctx.fillStyle = c.secretLoot ? "#92400e" : "#5c4028";
      ctx.fillRect(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
      ctx.strokeStyle = c.secretLoot ? "#fbbf24" : "#2e1f12";
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
      ctx.beginPath();
      ctx.moveTo(c.x - c.r, c.y - c.r); ctx.lineTo(c.x + c.r, c.y + c.r);
      ctx.moveTo(c.x + c.r, c.y - c.r); ctx.lineTo(c.x - c.r, c.y + c.r);
      ctx.stroke();
    }
    for (const b of state.barrels) {
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", b.x, b.y + 4);
    }

    // 5. Walls
    drawWalls();

    // 6. Enemies (sorted by Y for clean 2.5D overlap)
    state.enemies.sort((a, b) => a.y - b.y);
    for (const e of state.enemies) drawEnemy(e);

    // 7. Player & Drone
    drawPlayer();

    // 8. Projectiles
    for (const b of state.bullets) {
      ctx.save();
      ctx.strokeStyle = b.color;
      ctx.fillStyle = b.color;
      if (b.category === "flame") {
        ctx.globalAlpha = Math.max(0.2, b.life / b.maxLife);
        ctx.beginPath();
        ctx.arc(b.x, b.y, 8 + (1 - b.life / b.maxLife) * 14, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.category === "plasma" || b.category === "magma") {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.category === "magma" ? 5 : 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.category === "rocket_launcher") {
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(-7, -3, 14, 6);
        ctx.fillStyle = "#ff5722";
        ctx.fillRect(-11, -2, 5, 4);
      } else {
        ctx.lineWidth = b.category === "energy" ? 4 : 2.2;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 0.025, b.y - b.vy * 0.025);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const eb of state.enemyBullets) {
      ctx.fillStyle = eb.color;
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, eb.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 9. Particles
    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // 10. Dynamic Darkness & Flashlight / NVG Overlay
    drawLighting(camX, camY);

    // Hurt red vignette flash
    if (state.player.hurtFlash > 0) {
      ctx.fillStyle = `rgba(220, 38, 38, ${state.player.hurtFlash * 1.1})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // 11. Tactical Radar
    drawRadar();
  }

  // --- HUD & Shop UI ---
  function renderWeaponSlots() {
    if (!state) return;
    const p = state.player;
    weaponSlotsEl.innerHTML = "";
    for (let slot = 1; slot <= 5; slot++) {
      const wid = p.slotWeapons[slot];
      const w = wid ? getWeaponDef(wid) : null;
      const btn = document.createElement("button");
      btn.type = "button";
      const isEmpty = w && !w.infiniteAmmo && p.magAmmo[w.id] === 0 && p.reserveAmmo[w.ammoType] === 0;
      btn.className = "weapon-slot" + (p.activeSlot === slot ? " active" : "") + (!w ? " locked" : "") + (isEmpty ? " empty" : "");
      btn.innerHTML = `
        <span class="slot-num">[${slot}]</span>
        <span class="slot-name">${w ? w.name : "Užrakinta"}</span>
        <span class="slot-ammo">${w ? (w.infiniteAmmo ? "∞" : `${p.magAmmo[w.id]} / ${p.reserveAmmo[w.ammoType]}`) : "Pirk [B]"}</span>
      `;
      btn.addEventListener("click", () => switchSlot(slot));
      weaponSlotsEl.appendChild(btn);
    }
  }

  function updateHud() {
    const p = state.player;
    hudWave.textContent = state.wave;
    hudEnemies.textContent = state.enemies.length + state.toSpawn;
    hudKills.textContent = state.kills;
    hudCash.textContent = `$${state.cash}`;

    hpFill.style.width = `${clamp((p.hp / p.maxHp) * 100, 0, 100)}%`;
    hpText.textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;

    armorFill.style.width = p.maxArmor > 0 ? `${clamp((p.armor / p.maxArmor) * 100, 0, 100)}%` : "0%";
    armorText.textContent = `${Math.ceil(p.armor)}/${p.maxArmor}`;

    lvlNum.textContent = p.level;
    xpFill.style.width = `${clamp((p.xp / p.nextXp) * 100, 0, 100)}%`;
    xpText.textContent = `${p.xp}/${p.nextXp}`;

    hudMedkits.innerHTML = `[Q] Vaistinėlės: <strong>${p.medkits}</strong>`;
    hudDrone.innerHTML = `Dronas: <strong>${p.drone ? p.drone.name.split(" ").pop() : "Nėra"}</strong>`;
    const perkObj = DATA.startingPerks.find((pk) => pk.id === p.perk);
    hudPerk.innerHTML = `Perkas: <strong>${perkObj ? perkObj.name : p.perk}</strong>`;

    if (p.statPoints > 0) {
      statPointsBadge.textContent = p.statPoints;
      statPointsBadge.classList.remove("hidden");
    } else {
      statPointsBadge.classList.add("hidden");
    }

    const w = getActiveWeapon();
    if (w) {
      activeWeaponNameEl.textContent = w.name;
      ammoMagEl.textContent = p.reloadTimer > 0 ? "RLD" : p.magAmmo[w.id];
      ammoReserveEl.textContent = w.infiniteAmmo ? "∞" : p.reserveAmmo[w.ammoType];
      reloadHintEl.textContent = p.reloadTimer > 0 ? `Užtaisoma... ${p.reloadTimer.toFixed(1)}s` : "[R] Užtaisyti • [1-5] Ginklai";
    }

    // Update slot ammo labels cleanly
    const slotEls = weaponSlotsEl.children;
    for (let slot = 1; slot <= 5; slot++) {
      const el = slotEls[slot - 1];
      if (!el) continue;
      const wid = p.slotWeapons[slot];
      const sw = wid ? getWeaponDef(wid) : null;
      const ammoSpan = el.querySelector(".slot-ammo");
      if (sw && ammoSpan) {
        ammoSpan.textContent = sw.infiniteAmmo ? "∞" : `${p.magAmmo[sw.id]} / ${p.reserveAmmo[sw.ammoType]}`;
        const isEmpty = !sw.infiniteAmmo && p.magAmmo[sw.id] === 0 && p.reserveAmmo[sw.ammoType] === 0;
        el.classList.toggle("empty", isEmpty);
      }
    }

    // Boss bar
    const boss = state.enemies.find((e) => e.isBoss);
    if (boss) {
      bossBarWrap.classList.remove("hidden");
      bossNameEl.textContent = boss.name;
      bossFillEl.style.width = `${clamp((boss.hp / boss.maxHp) * 100, 0, 100)}%`;
    } else {
      bossBarWrap.classList.add("hidden");
    }
  }

  function renderShop() {
    if (!state) return;
    const p = state.player;
    shopCash.textContent = `$${state.cash}`;
    shopPoints.textContent = p.statPoints;
    shopBody.innerHTML = "";

    if (shopTab === "weapons") {
      for (const w of DATA.weapons) {
        const owned = !!p.ownedWeapons[w.id];
        const equipped = p.slotWeapons[w.slot] === w.id;
        const canStr = p.stats.strength >= w.strengthReq;
        const card = document.createElement("div");
        card.className = "shop-item" + (owned ? " owned" : "");
        card.innerHTML = `
          <div>
            <div class="shop-item-head">
              <strong>${w.name}</strong>
              <span class="shop-tag">SLOT ${w.slot}</span>
            </div>
            <p class="shop-desc">${w.description}</p>
            <div class="shop-meta">DMG: ${w.damage}${w.pellets > 1 ? `×${w.pellets}` : ""} • RPM: ${w.fireRateRpm} • Reikia STR: ${w.strengthReq}</div>
          </div>
        `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "shop-buy-btn";
        if (equipped) {
          btn.textContent = "PRISKIRTAS";
          btn.disabled = true;
        } else if (owned) {
          btn.textContent = "UŽSIDĖTI Į SLOTĄ " + w.slot;
          btn.onclick = () => { p.slotWeapons[w.slot] = w.id; p.activeSlot = w.slot; renderWeaponSlots(); renderShop(); };
        } else {
          btn.textContent = canStr ? `PIRKTI — $${w.price}` : `REIKIA STR ${w.strengthReq} ($${w.price})`;
          btn.disabled = !canStr || state.cash < w.price;
          btn.onclick = () => {
            state.cash -= w.price;
            p.ownedWeapons[w.id] = true;
            p.slotWeapons[w.slot] = w.id;
            p.activeSlot = w.slot;
            if (!w.infiniteAmmo) p.reserveAmmo[w.ammoType] += w.magSize * 2;
            SFX.playShopBuy();
            renderWeaponSlots();
            renderShop();
            updateHud();
          };
        }
        card.appendChild(btn);
        shopBody.appendChild(card);
      }
    } else if (shopTab === "ammo") {
      // Medkit
      const medCard = document.createElement("div");
      medCard.className = "shop-item";
      medCard.innerHTML = `<div><div class="shop-item-head"><strong>Vaistinėlė (+65 HP)</strong><span class="shop-tag">TURIMA: ${p.medkits}</span></div><p class="shop-desc">Greitas gydymas kovoje paspaudus [Q] arba [H].</p></div>`;
      const mBtn = document.createElement("button");
      mBtn.className = "shop-buy-btn";
      mBtn.textContent = "PIRKTI — $90";
      mBtn.disabled = state.cash < 90;
      mBtn.onclick = () => { state.cash -= 90; p.medkits += 1; SFX.playShopBuy(); renderShop(); updateHud(); };
      medCard.appendChild(mBtn);
      shopBody.appendChild(medCard);

      for (const [key, ammo] of Object.entries(DATA.ammoTypes)) {
        if (key === "infinite") continue;
        const card = document.createElement("div");
        card.className = "shop-item";
        card.innerHTML = `<div><div class="shop-item-head"><strong>${ammo.label}</strong><span class="shop-tag">TURIMA: ${p.reserveAmmo[key]}</span></div><p class="shop-desc">Prideda +${ammo.packSize} šovinių atsargų.</p></div>`;
        const btn = document.createElement("button");
        btn.className = "shop-buy-btn";
        btn.textContent = `PIRKTI +${ammo.packSize} — $${ammo.packPrice}`;
        btn.disabled = state.cash < ammo.packPrice;
        btn.onclick = () => { state.cash -= ammo.packPrice; p.reserveAmmo[key] += ammo.packSize; SFX.playShopBuy(); renderShop(); updateHud(); };
        card.appendChild(btn);
        shopBody.appendChild(card);
      }
    } else if (shopTab === "armor") {
      for (const a of DATA.armors) {
        const canStr = p.stats.strength >= a.strengthReq;
        const card = document.createElement("div");
        card.className = "shop-item" + (p.armorId === a.id && p.armor > 0 ? " owned" : "");
        card.innerHTML = `<div><div class="shop-item-head"><strong>${a.name}</strong><span class="shop-tag">ŠARVAI</span></div><p class="shop-desc">Sugeria ${Math.round(a.absorption * 100)}% žalos • Talpa: ${a.durability} • STR: ${a.strengthReq}</p></div>`;
        const btn = document.createElement("button");
        btn.className = "shop-buy-btn";
        btn.textContent = canStr ? `PIRKTI / ATSTATYTI — $${a.price}` : `REIKIA STR ${a.strengthReq}`;
        btn.disabled = !canStr || state.cash < a.price;
        btn.onclick = () => {
          state.cash -= a.price;
          p.armorId = a.id; p.armor = a.durability; p.maxArmor = a.durability; p.armorAbsorption = a.absorption;
          SFX.playShopBuy(); renderShop(); updateHud();
        };
        card.appendChild(btn);
        shopBody.appendChild(card);
      }

      for (const d of DATA.drones) {
        const active = p.drone && p.drone.id === d.id;
        const card = document.createElement("div");
        card.className = "shop-item" + (active ? " owned" : "");
        card.innerHTML = `<div><div class="shop-item-head"><strong>${d.name}</strong><span class="shop-tag">DRONAS</span></div><p class="shop-desc">Automatiškai seka tave ir šaudo į artimiausius monstrus (${d.damage} DMG).</p></div>`;
        const btn = document.createElement("button");
        btn.className = "shop-buy-btn";
        btn.textContent = active ? "AKTYVUS" : `PIRKTI — $${d.price}`;
        btn.disabled = active || state.cash < d.price;
        btn.onclick = () => {
          state.cash -= d.price;
          p.drone = { ...d, x: p.x + 30, y: p.y, orbitAngle: 0, fireCd: 0 };
          SFX.playShopBuy(); renderShop(); updateHud();
        };
        card.appendChild(btn);
        shopBody.appendChild(card);
      }

      for (const imp of DATA.implants) {
        const installed = !!p.implants[imp.id];
        const canInt = p.stats.intelligence >= imp.intReq;
        const card = document.createElement("div");
        card.className = "shop-item" + (installed ? " owned" : "");
        card.innerHTML = `<div><div class="shop-item-head"><strong>${imp.name}</strong><span class="shop-tag">IMPLANTAS</span></div><p class="shop-desc">${imp.desc}</p><div class="shop-meta">Reikia INT: ${imp.intReq}</div></div>`;
        const btn = document.createElement("button");
        btn.className = "shop-buy-btn";
        btn.textContent = installed ? "ĮDIEGTAS" : canInt ? `ĮDIEGTI — $${imp.price}` : `REIKIA INT ${imp.intReq}`;
        btn.disabled = installed || !canInt || state.cash < imp.price;
        btn.onclick = () => {
          state.cash -= imp.price;
          p.implants[imp.id] = true;
          SFX.playShopBuy(); renderShop(); updateHud();
        };
        card.appendChild(btn);
        shopBody.appendChild(card);
      }
    } else if (shopTab === "stats") {
      const statInfo = [
        ["health", "Health (Gyvybė)", "+12 Max HP už tašką"],
        ["strength", "Strength (Jėga)", "Atveria sunkius ginklus ir šarvus (+2 HP)"],
        ["speed", "Speed (Greitis)", "+4.5 px/s judėjimo greitis"],
        ["accuracy", "Accuracy (Tikslumas)", "-3.5% sklaida, +1.5% crit šansas"],
        ["intelligence", "Intelligence (Intelektas)", "Atveria implantus, +2.5% drono žala"]
      ];
      for (const [key, label, desc] of statInfo) {
        const card = document.createElement("div");
        card.className = "shop-item";
        card.innerHTML = `<div><div class="shop-item-head"><strong>${label}</strong><span class="shop-tag">${p.stats[key]}</span></div><p class="shop-desc">${desc}</p></div>`;
        const btn = document.createElement("button");
        btn.className = "shop-buy-btn";
        btn.textContent = "+5 TAŠKAI (KAINA: 1 RPG TAŠKAS)";
        btn.disabled = p.statPoints <= 0;
        btn.onclick = () => {
          p.statPoints -= 1;
          p.stats[key] += 5;
          if (key === "health") { p.maxHp += 15; p.hp += 15; }
          if (key === "strength") { p.maxHp += 4; p.hp += 4; }
          SFX.playShopBuy(); renderShop(); updateHud();
        };
        card.appendChild(btn);
        shopBody.appendChild(card);
      }
    }
  }

  function toggleShop() {
    if (!running || !state) return;
    if (shopDialog.open) {
      shopDialog.close();
      paused = false;
    } else {
      paused = true;
      mouse.down = false;
      renderShop();
      shopDialog.showModal();
    }
  }

  function useMedkit() {
    if (!state || paused) return;
    const p = state.player;
    if (p.medkits > 0 && p.hp < p.maxHp) {
      p.medkits -= 1;
      p.hp = Math.min(p.maxHp, p.hp + 65);
      SFX.playPickup();
      toast("+65 HP atstatyta!", "info");
      updateHud();
    }
  }

  function endGame() {
    running = false;
    paused = true;
    mouse.down = false;
    gameoverStats.innerHTML = `
      <div class="go-stat"><span>Pasiekta banga</span><strong>${state.wave}</strong></div>
      <div class="go-stat"><span>Nužudyta monstrų</span><strong>${state.kills}</strong></div>
      <div class="go-stat"><span>Veikėjo lygis</span><strong>${state.player.level}</strong></div>
      <div class="go-stat"><span>Likę pinigai</span><strong class="cash-txt">$${state.cash}</strong></div>
    `;
    gameoverScreen.classList.remove("hidden");
  }

  // --- Perk Picker Setup ---
  function renderPerkPicker() {
    perkGrid.innerHTML = "";
    for (const pk of DATA.startingPerks) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "perk-card" + (pk.id === selectedPerkId ? " selected" : "");
      btn.innerHTML = `<strong>${pk.name}</strong><span>${pk.description}</span>`;
      btn.onclick = () => {
        selectedPerkId = pk.id;
        renderPerkPicker();
      };
      perkGrid.appendChild(btn);
    }
  }
  renderPerkPicker();

  // --- Events ---
  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (!running) return;
    if (e.code === "KeyB" || e.code === "Tab") { e.preventDefault(); toggleShop(); }
    if (e.code === "Escape" && shopDialog.open) { e.preventDefault(); toggleShop(); }
    if (paused) return;
    if (e.code === "Digit1") switchSlot(1);
    if (e.code === "Digit2") switchSlot(2);
    if (e.code === "Digit3") switchSlot(3);
    if (e.code === "Digit4") switchSlot(4);
    if (e.code === "Digit5") switchSlot(5);
    if (e.code === "KeyR") startReload();
    if (e.code === "KeyQ" || e.code === "KeyH") useMedkit();
    if (e.code === "KeyF") {
      lightMode = lightMode === "flashlight" ? "nvg" : "flashlight";
      btnNvg.textContent = lightMode === "nvg" ? "[F] NVG: ĮJ." : "[F] ŽIBINTUVĖLIS";
    }
  });

  window.addEventListener("keyup", (e) => { keys[e.code] = false; });

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  canvas.addEventListener("mousedown", (e) => {
    if (e.button === 0) { SFX.unlock(); mouse.down = true; }
  });
  window.addEventListener("mouseup", () => { mouse.down = false; });
  canvas.addEventListener("wheel", (e) => {
    if (!running || paused || !state) return;
    const dir = e.deltaY > 0 ? 1 : -1;
    let slot = state.player.activeSlot;
    for (let k = 0; k < 5; k++) {
      slot = ((slot - 1 + dir + 5) % 5) + 1;
      if (state.player.slotWeapons[slot]) { switchSlot(slot); break; }
    }
  });

  btnShop.onclick = toggleShop;
  btnCloseShop.onclick = toggleShop;
  shopDialog.addEventListener("cancel", (e) => { e.preventDefault(); toggleShop(); });

  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll(".tab-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      shopTab = b.dataset.tab;
      renderShop();
    };
  });

  btnBlood.onclick = () => {
    bloodMode = bloodMode === "green" ? "red" : "green";
    btnBlood.textContent = bloodMode === "green" ? "KRAUJAS: ŽALIAS" : "KRAUJAS: RAUDONAS";
  };
  btnNvg.onclick = () => {
    lightMode = lightMode === "flashlight" ? "nvg" : "flashlight";
    btnNvg.textContent = lightMode === "nvg" ? "[F] NVG: ĮJ." : "[F] ŽIBINTUVĖLIS";
  };
  btnMute.onclick = () => {
    const next = !SFX.isMuted();
    SFX.setMuted(next);
    btnMute.textContent = next ? "GARSAS: IŠJ." : "GARSAS: ĮJ.";
  };

  btnStart.onclick = () => {
    SFX.unlock();
    startScreen.classList.add("hidden");
    gameoverScreen.classList.add("hidden");
    initState();
    running = true;
    paused = false;
  };
  btnRestart.onclick = () => {
    gameoverScreen.classList.add("hidden");
    startScreen.classList.remove("hidden");
  };

  // Main 60 FPS loop
  function frame(ts) {
    const dt = Math.min(0.05, (ts - lastTime) / 1000 || 0.016);
    lastTime = ts;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
