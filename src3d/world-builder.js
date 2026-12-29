import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createBuildingMaterials, createVilniusAddressPlaqueTexture } from './textures.js';

const DECAL_SIZE = 2048;
const DECAL_WORLD_SPAN = 960;

function pointInPoly(px, pz, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], zi = pts[i][1];
    const xj = pts[j][0], zj = pts[j][1];
    const intersect = ((zi > pz) !== (zj > pz)) &&
      (px < ((xj - xi) * (pz - zi)) / (zj - zi + 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function closestPointOnSegment(px, pz, ax, az, bx, bz) {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  if (lenSq < 1e-8) return [ax, az];
  let t = ((px - ax) * abx + (pz - az) * abz) / lenSq;
  if (t < 0) t = 0; else if (t > 1) t = 1;
  return [ax + abx * t, az + abz * t];
}

function makeTextSprite(text, bgColor = 'rgba(15, 23, 42, 0.86)', borderColor = '#f59e0b', textColor = '#fef3c7') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(8, 12, 496, 72, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = 'bold 30px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 49);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.9, depthTest: true });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(10.5, 2.0, 1);
  return sp;
}

function abbreviateStreet(streetRaw) {
  const s = (streetRaw || '').toLowerCase();
  if (s.includes('žirmūn') || s.includes('zirmun')) return 'ŽRM';
  if (s.includes('verki')) return 'VRK';
  if (s.includes('kareiv')) return 'KRV';
  if (s.includes('apkas')) return 'APK';
  if (s.includes('tuskul')) return 'TSK';
  if (s.includes('minties')) return 'MNT';
  if (s.includes('lukšio') || s.includes('luksio')) return 'LKS';
  return 'ŽRM';
}

function parseStreetAndNumber(rawName, fallbackIdx) {
  if (!rawName) return { street: 'ŽRM', number: `${fallbackIdx}` };
  const m = rawName.match(/^(.+?)\s+(\d+[A-Za-z]?)$/);
  if (m) return { street: abbreviateStreet(m[1]), number: m[2] };
  return { street: 'ŽRM', number: rawName.slice(0, 5) };
}

function buildRoadRibbonGeometry(pts, width, yOffset) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const half = width * 0.5;
  let distAcc = 0;

  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i];
    if (i > 0) distAcc += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
    let dx = 0, dz = 0;
    if (i < pts.length - 1) { dx += pts[i + 1][0] - x; dz += pts[i + 1][1] - z; }
    if (i > 0) { dx += x - pts[i - 1][0]; dz += z - pts[i - 1][1]; }
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len;
    const nz = dx / len;

    positions.push(x + nx * half, yOffset, z + nz * half);
    positions.push(x - nx * half, yOffset, z - nz * half);
    uvs.push(0, distAcc * 0.12);
    uvs.push(1, distAcc * 0.12);

    if (i < pts.length - 1) {
      const base = i * 2;
      indices.push(base, base + 2, base + 1);
      indices.push(base + 1, base + 2, base + 3);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Authentic Vilnius Red-and-White Trolleybus (for Žirmūnų žiedas turnaround & Žirmūnų g.!)
function createVilniusTrolleybus() {
  const g = new THREE.Group();
  const bodyWhite = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.3 });
  const bodyRed = new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.4, metalness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.75 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.15, 11.8), bodyRed);
  lower.position.y = 1.05; lower.castShadow = true;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.35, 11.7), bodyWhite);
  upper.position.y = 2.28; upper.castShadow = true;
  const win = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.95, 11.1), glassMat);
  win.position.y = 2.22;
  const roofUnit = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.36, 4.8), bodyWhite);
  roofUnit.position.y = 3.12;

  // Twin pantograph trolley poles reaching up to overhead catenary wires
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 });
  const poleGeo = new THREE.CylinderGeometry(0.035, 0.035, 4.4, 5);
  const p1 = new THREE.Mesh(poleGeo, poleMat);
  p1.position.set(-0.35, 4.6, -2.5); p1.rotation.x = -0.68;
  const p2 = p1.clone(); p2.position.x = 0.35;

  // 4 wheels
  const wGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.32, 10);
  for (const [wx, wz] of [[-1.25, 3.6], [1.25, 3.6], [-1.25, -3.5], [1.25, -3.5]]) {
    const w = new THREE.Mesh(wGeo, wheelMat);
    w.rotation.z = Math.PI / 2; w.position.set(wx, 0.46, wz);
    g.add(w);
  }
  g.add(lower, upper, win, roofUnit, p1, p2);
  return g;
}

// Zebra pedestrian crosswalk decal mesh on road
function createCrosswalkMesh(x, z, angle, width = 10.5) {
  const g = new THREE.Group();
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.84 });
  const stripeCount = Math.max(4, Math.floor(width / 1.15));
  for (let i = 0; i < stripeCount; i++) {
    const off = (i - (stripeCount - 1) / 2) * 1.1;
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 3.2), stripeMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(off, 0.14, 0);
    g.add(stripe);
  }
  g.position.set(x, 0, z);
  g.rotation.y = angle;
  return g;
}

export async function buildZirmunaiWorld(scene) {
  const res = await fetch('./data/zirmunai-map.json');
  if (!res.ok) throw new Error('Nepavyko užkrauti ./data/zirmunai-map.json');
  const mapData = await res.json();

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const { roofMat, wallMats, asphaltSet, paverSet, grassSet, cobbleSet, pitchTex, treeMats } = createBuildingMaterials();

  // 1. Textured Žirmūnai natural grass & moss base (Color + Bump!)
  const groundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1500, 1500),
    new THREE.MeshStandardMaterial({
      map: grassSet.map,
      bumpMap: grassSet.bumpMap,
      bumpScale: 0.16,
      color: 0xffffff,
      roughness: 0.94,
      metalness: 0.02
    })
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  worldGroup.add(groundMesh);

  // 2. Persistent Blood, Corpses & Blast Crater Decal Layer
  const decalCanvas = document.createElement('canvas');
  decalCanvas.width = DECAL_SIZE;
  decalCanvas.height = DECAL_SIZE;
  const dctx = decalCanvas.getContext('2d');
  const decalTex = new THREE.CanvasTexture(decalCanvas);
  decalTex.colorSpace = THREE.SRGBColorSpace;
  const decalPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(DECAL_WORLD_SPAN, DECAL_WORLD_SPAN),
    new THREE.MeshBasicMaterial({ map: decalTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })
  );
  decalPlane.rotation.x = -Math.PI / 2;
  decalPlane.position.y = 0.17;
  worldGroup.add(decalPlane);

  let decalDirty = false;
  function worldToDecal(x, z) {
    return [(x / DECAL_WORLD_SPAN + 0.5) * DECAL_SIZE, (z / DECAL_WORLD_SPAN + 0.5) * DECAL_SIZE];
  }
  function paintBlood(x, z, bloodMode = 'red', count = 8, radiusScale = 0.75) {
    const [u, v] = worldToDecal(x, z);
    if (u < 0 || u > DECAL_SIZE || v < 0 || v > DECAL_SIZE) return;
    const pal = bloodMode === 'green'
      ? ['#14532d', '#15803d', '#22c55e', '#4ade80']
      : ['#450a0a', '#7f1d1d', '#991b1b', '#dc2626'];
    dctx.save();
    // Compact central blood puddle
    dctx.fillStyle = pal[1];
    dctx.globalAlpha = 0.65;
    dctx.beginPath();
    dctx.ellipse(u, v, 2.0 * radiusScale, 1.6 * radiusScale, Math.random() * Math.PI, 0, Math.PI * 2);
    dctx.fill();
    // Crisp smaller splatter droplets
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = (0.8 + Math.random() * 5.2) * radiusScale;
      const r = (0.65 + Math.random() * 1.65) * radiusScale;
      dctx.fillStyle = pal[Math.floor(Math.random() * pal.length)];
      dctx.globalAlpha = 0.62 + Math.random() * 0.28;
      dctx.beginPath();
      dctx.ellipse(u + Math.cos(a) * dist, v + Math.sin(a) * dist, r * 1.25, r * 0.6, a, 0, Math.PI * 2);
      dctx.fill();
    }
    dctx.restore();
    decalDirty = true;
  }
  function paintScorch(x, z, worldRadius) {
    const [u, v] = worldToDecal(x, z);
    if (u < 0 || u > DECAL_SIZE || v < 0 || v > DECAL_SIZE) return;
    const r = (worldRadius / DECAL_WORLD_SPAN) * DECAL_SIZE * 1.1;
    dctx.save();
    const g = dctx.createRadialGradient(u, v, 1, u, v, r);
    g.addColorStop(0, 'rgba(8,8,8,0.92)');
    g.addColorStop(0.55, 'rgba(30,18,12,0.52)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = g;
    dctx.beginPath(); dctx.arc(u, v, r, 0, Math.PI * 2); dctx.fill();
    dctx.restore();
    decalDirty = true;
  }
  function clearDecals() { dctx.clearRect(0, 0, DECAL_SIZE, DECAL_SIZE); decalTex.needsUpdate = true; decalDirty = false; }
  function flushDecals() { if (decalDirty) { decalTex.needsUpdate = true; decalDirty = false; } }

  // 3. Real OSM Areas + Mowed Football Pitch Turf & Parking Asphalt!
  const areaMaterials = {
    parking: new THREE.MeshStandardMaterial({ map: asphaltSet.map, bumpMap: asphaltSet.bumpMap, bumpScale: 0.1, color: 0x7b8590, roughness: 0.88 }),
    pitch: new THREE.MeshStandardMaterial({ map: pitchTex, color: 0xffffff, roughness: 0.86 }),
    forest: new THREE.MeshStandardMaterial({ map: grassSet.map, color: 0x5c7d56, roughness: 0.95 }),
    grass: new THREE.MeshStandardMaterial({ map: grassSet.map, color: 0x98b88c, roughness: 0.94 }),
    water: new THREE.MeshStandardMaterial({ color: 0x1e4f73, roughness: 0.16, metalness: 0.5 })
  };
  const areaY = { forest: 0.01, grass: 0.02, parking: 0.04, pitch: 0.055, water: 0.03 };

  for (const area of mapData.areas) {
    if (area.pts.length < 3) continue;
    const shape = new THREE.Shape();
    shape.moveTo(area.pts[0][0], -area.pts[0][1]);
    for (let i = 1; i < area.pts.length; i++) shape.lineTo(area.pts[i][0], -area.pts[i][1]);
    shape.closePath();
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), areaMaterials[area.kind] || areaMaterials.grass);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = areaY[area.kind] || 0.02;
    mesh.receiveShadow = true;
    worldGroup.add(mesh);

    // Add authentic white pitch lines on football pitches!
    if (area.kind === 'pitch') {
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const [px, pz] of area.pts) {
        if (px < minX) minX = px; if (px > maxX) maxX = px;
        if (pz < minZ) minZ = pz; if (pz > maxZ) maxZ = pz;
      }
      const pw = maxX - minX, pd = maxZ - minZ;
      const pcx = (minX + maxX) / 2, pcz = (minZ + maxZ) / 2;
      if (pw > 30 && pd > 20) {
        // Red athletics track border around stadium pitch (matching Google Satellite NE Futbolo aikštė & VESK!)
        const trackRing = new THREE.Mesh(
          new THREE.PlaneGeometry(pw + 9, pd + 9),
          new THREE.MeshStandardMaterial({ color: 0x9e3b2e, roughness: 0.9 })
        );
        trackRing.rotation.x = -Math.PI / 2;
        trackRing.position.set(pcx, 0.048, pcz);
        worldGroup.add(trackRing);

        const lineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85 });
        const centerCircle = new THREE.Mesh(new THREE.RingGeometry(5.5, 6.0, 28), lineMat);
        centerCircle.rotation.x = -Math.PI / 2;
        centerCircle.position.set(pcx, 0.08, pcz);
        worldGroup.add(centerCircle);
      }
    }
  }

  // 4. Real OSM Roads, Concrete Paver Sidewalks (with Bump!), Zebra Crosswalks & Overhead Trolleybus Wires!
  const majorRoadMat = new THREE.MeshStandardMaterial({ map: asphaltSet.map, bumpMap: asphaltSet.bumpMap, bumpScale: 0.14, color: 0xaab4c0, roughness: 0.84 });
  const minorRoadMat = new THREE.MeshStandardMaterial({ map: asphaltSet.map, bumpMap: asphaltSet.bumpMap, bumpScale: 0.1, color: 0x78828e, roughness: 0.88 });
  const footMat = new THREE.MeshStandardMaterial({ map: paverSet.map, bumpMap: paverSet.bumpMap, bumpScale: 0.14, color: 0xb0bac4, roughness: 0.88 });
  const laneLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.8 });

  const lampPositions = [];
  const majorRoadPoints = [];
  const catenaryVerts = []; // Twin overhead Vilnius trolleybus wires!

  for (const road of mapData.roads) {
    if (road.pts.length < 2) continue;
    const yOff = road.isMajor ? 0.11 : road.isFoot ? 0.075 : 0.095;
    const geo = buildRoadRibbonGeometry(road.pts, road.width, yOff);
    const mesh = new THREE.Mesh(geo, road.isMajor ? majorRoadMat : road.isFoot ? footMat : minorRoadMat);
    mesh.receiveShadow = true;
    worldGroup.add(mesh);

    if (road.isMajor) {
      const stripeGeo = buildRoadRibbonGeometry(road.pts, 0.25, 0.128);
      worldGroup.add(new THREE.Mesh(stripeGeo, laneLineMat));

      // Twin overhead trolleybus catenary wires along Žirmūnų g. & Verkių g.
      const isTrolleyRoad = !road.name || road.name.includes('Žirmūn') || road.name.includes('Verki');
      let accum = 0;
      for (let i = 1; i < road.pts.length; i++) {
        const [x1, z1] = road.pts[i - 1];
        const [x2, z2] = road.pts[i];
        const segLen = Math.hypot(x2 - x1, z2 - z1);
        const nx = -(z2 - z1) / (segLen || 1);
        const nz = (x2 - x1) / (segLen || 1);
        majorRoadPoints.push([(x1 + x2) * 0.5, (z1 + z2) * 0.5]);

        if (isTrolleyRoad) {
          for (const side of [-2.4, -1.7, 1.7, 2.4]) {
            catenaryVerts.push(x1 + nx * side, 6.25, z1 + nz * side, x2 + nx * side, 6.25, z2 + nz * side);
          }
        }

        accum += segLen;
        if (accum >= 30) {
          accum = 0;
          const lx = x2 + nx * (road.width * 0.5 + 1.45);
          const lz = z2 + nz * (road.width * 0.5 + 1.45);
          if (!lampPositions.some((p) => Math.hypot(p.x - lx, p.z - lz) < 22)) {
            lampPositions.push({ x: lx, z: lz });
          }
        }
      }
    }
  }

  if (catenaryVerts.length > 0) {
    const wireGeo = new THREE.BufferGeometry();
    wireGeo.setAttribute('position', new THREE.Float32BufferAttribute(catenaryVerts, 3));
    const wireLines = new THREE.LineSegments(wireGeo, new THREE.LineBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.7 }));
    worldGroup.add(wireLines);
  }

  // Authentic Verkių g. Cobblestone Roundabout + Zebra Crosswalks + Red-White Chevron Bollards!
  const evacLm = mapData.landmarks.find((l) => l.kind === 'evac');
  if (evacLm) {
    const rb = new THREE.Mesh(
      new THREE.CylinderGeometry(8.6, 9.4, 0.36, 28),
      new THREE.MeshStandardMaterial({ map: cobbleSet.map, bumpMap: cobbleSet.bumpMap, bumpScale: 0.2, color: 0xc2cad4, roughness: 0.86 })
    );
    rb.position.set(evacLm.x, 0.18, evacLm.z);
    rb.receiveShadow = true;
    worldGroup.add(rb);

    // 4 zebra crosswalks & red-white chevron bollards around roundabout approaches
    const bollardGeo = new THREE.CylinderGeometry(0.14, 0.16, 1.05, 8);
    const bollardMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + 0.35;
      worldGroup.add(createCrosswalkMesh(evacLm.x + Math.cos(a) * 14.5, evacLm.z + Math.sin(a) * 14.5, a, 9.5));
      const bol = new THREE.Mesh(bollardGeo, bollardMat);
      bol.position.set(evacLm.x + Math.cos(a) * 11.2, 0.55, evacLm.z + Math.sin(a) * 11.2);
      worldGroup.add(bol);
    }
  }

  // 5. Real 114 OSM 3D Buildings + Authentic Street View Style Overrides + Vilnius House Number Plaque on EVERY Building!
  const buildingColliders = [];
  const buildingMeshes = [];
  const housePlaques = [];
  const roofDetailMat = new THREE.MeshStandardMaterial({ color: 0x414a56, roughness: 0.84, metalness: 0.25 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88 });

  let unlabeledCount = 0;
  for (const b of mapData.buildings) {
    if (b.pts.length < 3) continue;

    // Exact Street View architectural style matching by verified Žirmūnai address!
    let style = b.style;
    let height = b.height;
    const nm = (b.name || '').trim();
    if (nm === 'Žirmūnų g. 143') { style = 'vesk_dark'; height = 14.5; }
    else if (nm === 'Žirmūnų g. 139' || nm === 'Žirmūnų g. 139A') { style = 'arena_metal'; height = 9.5; }
    else if (nm === 'Žirmūnų g. 114' || nm === 'Žirmūnų g. 84' || nm === 'Žirmūnų g. 106E') { style = 'commercial'; height = Math.max(7.2, Math.min(9.5, height)); }
    else if (nm === 'Žirmūnų g. 110') { style = 'institution_brick'; height = 7.4; }
    else if (style === 'garage' && Math.hypot(b.cx - (-159), b.cz - 158) < 95) { style = 'vianor_blue'; height = 5.4; }

    const shape = new THREE.Shape();
    shape.moveTo(b.pts[0][0], -b.pts[0][1]);
    for (let i = 1; i < b.pts.length; i++) shape.lineTo(b.pts[i][0], -b.pts[i][1]);
    shape.closePath();

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 1 });
    const myWallMat = (wallMats[style] || wallMats.panel_renovated).clone();
    const myRoofMat = roofMat.clone();

    const mesh = new THREE.Mesh(extrudeGeo, [myRoofMat, myWallMat]);
    mesh.rotation.x = -Math.PI / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    worldGroup.add(mesh);

    // Rooftop details (elevator penthouses on 9-story towers, vents on 5-story blocks)
    if (style === 'tower_9') {
      const pent = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.8, 4.6), roofDetailMat);
      pent.position.set(b.cx, height + 1.4, b.cz);
      pent.castShadow = true;
      worldGroup.add(pent);
    } else if (height >= 12) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.7), roofDetailMat);
      vent.position.set(b.cx, height + 0.55, b.cz);
      worldGroup.add(vent);
    }

    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const [px, pz] of b.pts) {
      if (px < minX) minX = px; if (px > maxX) maxX = px;
      if (pz < minZ) minZ = pz; if (pz > maxZ) maxZ = pz;
    }

    // Concrete entrance canopy on south/front edge of 5-story residential blocks
    if (style === 'panel_renovated' || style === 'panel_soviet') {
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 1.5), canopyMat);
      canopy.position.set(b.cx, 2.8, maxZ + 0.65);
      worldGroup.add(canopy);
    }

    // COMPACT VILNIUS WALL-MOUNTED HOUSE NUMBER PLAQUE ("ŽRM 121") FLUSH AGAINST THE BUILDING WALL!
    if (!nm) unlabeledCount++;
    const parsed = parseStreetAndNumber(nm, unlabeledCount);
    const is121 = nm === 'Žirmūnų g. 121';
    const plaqueTex = createVilniusAddressPlaqueTexture(parsed.street, parsed.number, is121);
    const plaqueMat = new THREE.MeshBasicMaterial({ map: plaqueTex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });

    // Pick the best camera-visible (south/front-facing) outer wall edge of this building polygon
    let bestEdge = null;
    let bestScore = -Infinity;
    for (let ei = 0; ei < b.pts.length; ei++) {
      const [ax, az] = b.pts[ei];
      const [bx, bz] = b.pts[(ei + 1) % b.pts.length];
      const ex = bx - ax, ez = bz - az;
      const len = Math.hypot(ex, ez);
      if (len < 2.2) continue;
      const mx = (ax + bx) * 0.5, mz = (az + bz) * 0.5;
      let nx = -ez / len, nz = ex / len;
      // Ensure (nx, nz) points OUTWARD from building polygon
      if (pointInPoly(mx + nx * 0.35, mz + nz * 0.35, b.pts)) {
        nx = -nx; nz = -nz;
      }
      // Prefer south-facing (+Z) and reasonably long wall faces visible from the isometric camera
      const score = nz * 18 + Math.min(len, 22) * 0.45;
      if (score > bestScore) {
        bestScore = score;
        bestEdge = { mx, mz, nx, nz, len };
      }
    }

    if (bestEdge) {
      const pw = clampNum(Math.min(bestEdge.len * 0.48, is121 ? 3.1 : 2.35), 1.65, is121 ? 3.1 : 2.35);
      const ph = pw * (112 / 256);
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), plaqueMat);
      const wallY = clampNum(height * 0.55, Math.min(2.6, height * 0.65), Math.max(2.6, height - 1.15));
      plaque.position.set(
        bestEdge.mx + bestEdge.nx * 0.14,
        wallY,
        bestEdge.mz + bestEdge.nz * 0.14
      );
      plaque.rotation.y = Math.atan2(bestEdge.nx, bestEdge.nz);
      worldGroup.add(plaque);
      housePlaques.push(plaque);
    }

    const collider = {
      id: b.id, name: nm || `${parsed.street} ${parsed.number}`, pts: b.pts, cx: b.cx, cz: b.cz, height,
      minX, maxX, minZ, maxZ, wallMat: myWallMat, roofMat: myRoofMat, mesh
    };
    buildingColliders.push(collider);
    buildingMeshes.push(collider);
  }

  function clampNum(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  // Keep wall-mounted plaques compact and realistic at all zoom distances!
  function updatePlaqueScales() {
    // Wall-mounted plaques stay naturally proportioned to their building facade
  }

  function setNightGlowFactor(darkness) {
    const windowGlow = Math.max(0, (darkness - 0.22) / 0.78) * 1.15;
    for (const b of buildingMeshes) b.wallMat.emissiveIntensity = windowGlow;
    bulbMat.emissiveIntensity = Math.max(0, (darkness - 0.18) / 0.82) * 2.2;
    stopAdMat.emissiveIntensity = 0.2 + darkness * 1.1;
  }

  function isInsideAnyBuilding(x, z, pad = 0) {
    for (const b of buildingColliders) {
      if (x < b.minX - pad || x > b.maxX + pad || z < b.minZ - pad || z > b.maxZ + pad) continue;
      if (pointInPoly(x, z, b.pts)) return b;
      if (pad > 0) {
        for (let i = 0; i < b.pts.length; i++) {
          const [ax, az] = b.pts[i];
          const [bx, bz] = b.pts[(i + 1) % b.pts.length];
          const [cx, cz] = closestPointOnSegment(x, z, ax, az, bx, bz);
          if (Math.hypot(x - cx, z - cz) < pad) return b;
        }
      }
    }
    return null;
  }

  function resolveBuildingCollisions(ent, radius) {
    let collided = false;
    for (const b of buildingColliders) {
      if (ent.x < b.minX - radius || ent.x > b.maxX + radius || ent.z < b.minZ - radius || ent.z > b.maxZ + radius) continue;
      const inside = pointInPoly(ent.x, ent.z, b.pts);
      let bestDistSq = Infinity, bestCx = ent.x, bestCz = ent.z;
      for (let i = 0; i < b.pts.length; i++) {
        const [ax, az] = b.pts[i];
        const [bx, bz] = b.pts[(i + 1) % b.pts.length];
        const [cx, cz] = closestPointOnSegment(ent.x, ent.z, ax, az, bx, bz);
        const dx = ent.x - cx, dz = ent.z - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) { bestDistSq = dSq; bestCx = cx; bestCz = cz; }
      }
      if (inside) {
        const dist = Math.sqrt(bestDistSq) || 0.001;
        ent.x = bestCx + ((bestCx - ent.x) / dist) * (radius + 0.14);
        ent.z = bestCz + ((bestCz - ent.z) / dist) * (radius + 0.14);
        collided = true;
      } else if (bestDistSq < radius * radius) {
        const dist = Math.sqrt(bestDistSq) || 0.001;
        const overlap = radius - dist;
        ent.x += ((ent.x - bestCx) / dist) * overlap;
        ent.z += ((ent.z - bestCz) / dist) * overlap;
        collided = true;
      }
    }
    return collided;
  }

  // 6. Instanced Vilnius Streetlamps
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0xffc86b, emissiveIntensity: 0 });
  if (lampPositions.length > 0) {
    const poleGeo = new THREE.CylinderGeometry(0.11, 0.16, 7.2, 7);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x3b4856, metalness: 0.65, roughness: 0.4 });
    const bulbGeo = new THREE.SphereGeometry(0.32, 8, 6);
    const poleInst = new THREE.InstancedMesh(poleGeo, poleMat, lampPositions.length);
    const bulbInst = new THREE.InstancedMesh(bulbGeo, bulbMat, lampPositions.length);
    const dummy = new THREE.Object3D();
    lampPositions.forEach((lp, i) => {
      dummy.position.set(lp.x, 3.6, lp.z); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      poleInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(lp.x, 7.28, lp.z); dummy.updateMatrix();
      bulbInst.setMatrixAt(i, dummy.matrix);
    });
    poleInst.instanceMatrix.needsUpdate = true;
    bulbInst.instanceMatrix.needsUpdate = true;
    worldGroup.add(poleInst, bulbInst);
  }

  // 7. Authentic Vilnius Glass Bus Stops + Yellow Tactile Strips + Blue Bus Sign Pole + Zebra Crosswalks!
  const stopMetalMat = new THREE.MeshStandardMaterial({ color: 0x262f38, metalness: 0.6, roughness: 0.35 });
  const stopGlassMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.28, roughness: 0.1 });
  const stopAdMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 0.2 });
  const tactileMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const signBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 });

  for (const bs of mapData.busStops) {
    const g = new THREE.Group();
    g.position.set(bs.x, 0, bs.z);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.16, 1.95), stopMetalMat);
    roof.position.y = 2.68; roof.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.45, 0.08), stopGlassMat);
    back.position.set(0, 1.32, -0.84);
    const adBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.3, 1.3), stopAdMat);
    adBox.position.set(2.1, 1.25, 0);
    // Yellow tactile warning strip at curb (exact Vilnius Street View detail!)
    const tactile = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.45), tactileMat);
    tactile.rotation.x = -Math.PI / 2;
    tactile.position.set(0, 0.13, 1.45);
    // Blue cylindrical Vilnius bus stop sign pole
    const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 6), stopMetalMat);
    signPole.position.set(-2.6, 1.45, 1.15);
    const signHead = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.65, 10), signBlueMat);
    signHead.position.set(-2.6, 2.55, 1.15);
    g.add(roof, back, adBox, tactile, signPole, signHead);
    worldGroup.add(g);

    // Pedestrian crosswalk near each bus stop
    worldGroup.add(createCrosswalkMesh(bs.x - 5.5, bs.z + 5.0, 0.15, 9.5));
  }

  // 8. Authentic Parked Vilnius Trolleybuses (at Žirmūnų žiedas turnaround & Šaltinėlio st.!)
  const trolleySpots = [
    { x: -136.5, z: -214.0, rot: 0.22 },
    { x: -144.0, z: -228.0, rot: 0.45 },
    { x: -64.0, z: -84.0, rot: 0.06 }
  ];
  const parkedCars = [];
  for (const ts of trolleySpots) {
    const safe = findSafeOpenPoint(ts.x, ts.z, 2.6);
    const tb = createVilniusTrolleybus();
    tb.position.set(safe.x, 0, safe.z);
    tb.rotation.y = ts.rot;
    worldGroup.add(tb);
    parkedCars.push({ x: safe.x, z: safe.z, r: 3.4 });
  }

  // 9. REALISTIC MULTI-BRANCH 3D TREES (Lindens/Maples, White-Bark Lithuanian Birches, & 4-Tiered Conifers!)
  const validTrees = [];
  for (const [tx, tz] of mapData.trees) {
    if (Math.abs(tx) > 440 || Math.abs(tz) > 440) continue;
    if (isInsideAnyBuilding(tx, tz, 1.7)) continue;
    validTrees.push([tx, tz]);
  }
  if (validTrees.length > 0) {
    // Build detailed branched deciduous trunk geometry (tapered trunk + flared roots + 3 upper branches!)
    const makeBranchedTrunkGeo = () => {
      const parts = [];
      const base = new THREE.CylinderGeometry(0.18, 0.36, 3.3, 8);
      base.translate(0, 1.65, 0);
      parts.push(base);
      const branchAngles = [
        [0.42, 0.0, 2.75, 1.65],
        [0.48, 2.1, 2.65, 1.55],
        [0.38, 4.2, 2.85, 1.5]
      ];
      for (const [tilt, yaw, by, blen] of branchAngles) {
        const br = new THREE.CylinderGeometry(0.06, 0.14, blen, 6);
        br.translate(0, blen * 0.5, 0);
        br.rotateZ(tilt);
        br.rotateY(yaw);
        br.translate(0, by, 0);
        parts.push(br);
      }
      return mergeGeometries(parts, false);
    };

    // Build realistic multi-cluster sculpted deciduous foliage canopy (5 organic overlapping leaf puffs!)
    const makeDeciduousCanopyGeo = () => {
      const puffs = [
        [0.0,  5.35,  0.0,  2.15, 1.65, 2.15],
        [1.35, 4.45,  0.55, 1.65, 1.35, 1.60],
        [-1.3, 4.55,  0.65, 1.60, 1.35, 1.55],
        [0.15, 4.40, -1.35, 1.65, 1.35, 1.60],
        [-0.4, 6.20, -0.25, 1.45, 1.15, 1.45]
      ];
      const parts = puffs.map(([x, y, z, sx, sy, sz]) => {
        const g = new THREE.IcosahedronGeometry(1.0, 2);
        // Organic vertex perturbation so foliage looks naturally ruffled, not smooth spheres!
        const pos = g.attributes.position;
        for (let vi = 0; vi < pos.count; vi++) {
          const vx = pos.getX(vi), vy = pos.getY(vi), vz = pos.getZ(vi);
          const n = 1 + 0.14 * Math.sin(vx * 5.3 + vy * 4.1) * Math.cos(vz * 4.7);
          pos.setXYZ(vi, vx * sx * n + x, vy * sy * n + y, vz * sz * n + z);
        }
        g.computeVertexNormals();
        return g;
      });
      return mergeGeometries(parts, false);
    };

    // Build realistic 4-tiered spruce/pine conifer canopy (overlapping bough layers!)
    const makeConiferCanopyGeo = () => {
      const tiers = [
        [2.4, 2.35, 2.5],
        [3.9, 1.95, 2.3],
        [5.3, 1.45, 2.0],
        [6.5, 0.90, 1.6]
      ];
      const parts = tiers.map(([y, rad, h], ti) => {
        const g = new THREE.ConeGeometry(rad, h, 10, 2);
        const pos = g.attributes.position;
        for (let vi = 0; vi < pos.count; vi++) {
          const vx = pos.getX(vi), vy = pos.getY(vi), vz = pos.getZ(vi);
          if (vy < 0) {
            const ang = Math.atan2(vz, vx);
            const droop = 1 + 0.16 * Math.sin(ang * 5 + ti * 1.4);
            pos.setXYZ(vi, vx * droop, vy - 0.14 * Math.abs(Math.sin(ang * 5)), vz * droop);
          }
        }
        g.translate(0, y, 0);
        g.computeVertexNormals();
        return g;
      });
      return mergeGeometries(parts, false);
    };

    const branchedTrunkGeo = makeBranchedTrunkGeo();
    const deciduousCanopyGeo = makeDeciduousCanopyGeo();
    const coniferTrunkGeo = new THREE.CylinderGeometry(0.14, 0.30, 3.6, 7);
    coniferTrunkGeo.translate(0, 1.8, 0);
    const coniferCanopyGeo = makeConiferCanopyGeo();

    // Split into Lindens/Maples (50%), Lithuanian White Birches (20%), and Spruces/Pines (30%)
    const lindens = [];
    const birches = [];
    const conifers = [];
    validTrees.forEach((pt, i) => {
      const m = i % 10;
      if (m < 5) lindens.push(pt);
      else if (m < 7) birches.push(pt);
      else conifers.push(pt);
    });

    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();

    const placeInstanced = (pts, trunkGeo, trunkMat, canopyGeo, canopyMat, palette, yScaleMin = 0.82) => {
      if (pts.length === 0) return;
      const tMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, pts.length);
      const cMesh = new THREE.InstancedMesh(canopyGeo, canopyMat, pts.length);
      tMesh.castShadow = true; tMesh.receiveShadow = true;
      cMesh.castShadow = true; cMesh.receiveShadow = true;

      pts.forEach(([tx, tz], i) => {
        const s = yScaleMin + ((i * 37) % 11) * 0.055;
        const rotY = ((i * 73) % 360) * (Math.PI / 180);
        dummy.position.set(tx, 0, tz);
        dummy.scale.set(s, s * (0.95 + ((i * 19) % 5) * 0.05), s);
        dummy.rotation.set(0, rotY, 0);
        dummy.updateMatrix();
        tMesh.setMatrixAt(i, dummy.matrix);
        cMesh.setMatrixAt(i, dummy.matrix);

        tint.setHex(palette[i % palette.length]);
        cMesh.setColorAt(i, tint);
      });
      tMesh.instanceMatrix.needsUpdate = true;
      cMesh.instanceMatrix.needsUpdate = true;
      if (cMesh.instanceColor) cMesh.instanceColor.needsUpdate = true;
      worldGroup.add(tMesh, cMesh);
    };

    placeInstanced(lindens, branchedTrunkGeo, treeMats.barkMat, deciduousCanopyGeo, treeMats.leafMat, [0xffffff, 0xe8f5d8, 0xd4ebc4, 0xf2f0c8], 0.85);
    placeInstanced(birches, branchedTrunkGeo, treeMats.birchBarkMat, deciduousCanopyGeo, treeMats.leafMat, [0xf6f7c8, 0xe6f4be, 0xdff0b5], 0.82);
    placeInstanced(conifers, coniferTrunkGeo, treeMats.barkMat, coniferCanopyGeo, treeMats.pineMat, [0xffffff, 0xd8eadc, 0xc4dfd0], 0.88);
  }

  // 10. Key Landmark Badges + Highlighted Home Target: Žirmūnų g. 121!
  for (const lm of mapData.landmarks) {
    const isShop = lm.kind === 'shop';
    const isBoss = lm.kind === 'boss_zone';
    const borderColor = isShop ? '#4ade80' : isBoss ? '#ef4444' : '#38bdf8';
    const sp = makeTextSprite(lm.name, 'rgba(10, 15, 22, 0.86)', borderColor, '#f8fafc');
    sp.position.set(lm.x, isShop ? 10.5 : 16.5, lm.z);
    worldGroup.add(sp);
  }

  const b121 = buildingColliders.find((b) => b.name === 'Žirmūnų g. 121') || { id: 52719665, cx: 304.1, cz: 1.1, height: 31, name: 'Žirmūnų g. 121' };
  const homeTarget = { x: b121.cx, z: b121.cz, height: b121.height || 31, name: 'Žirmūnų g. 121', buildingId: b121.id };

  // Special golden vertical light beacon & roof ring on Žirmūnų g. 121 so it's unmistakable in 3D too!
  const beaconBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 1.8, 55, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
  );
  beaconBeam.position.set(homeTarget.x, homeTarget.height + 27, homeTarget.z);
  worldGroup.add(beaconBeam);

  const homeLabel = makeTextSprite('🏠 ŽRM 121', 'rgba(21, 58, 122, 0.94)', '#facc15', '#ffffff');
  homeLabel.position.set(homeTarget.x, homeTarget.height + 5.0, homeTarget.z);
  homeLabel.scale.set(7.6, 1.5, 1);
  worldGroup.add(homeLabel);

  function findSafeOpenPoint(nearX, nearZ, minPad = 2.8) {
    if (!isInsideAnyBuilding(nearX, nearZ, minPad)) return { x: nearX, z: nearZ };
    for (let r = 3; r <= 65; r += 3) {
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
        const tx = nearX + Math.cos(a) * r;
        const tz = nearZ + Math.sin(a) * r;
        if (!isInsideAnyBuilding(tx, tz, minPad)) return { x: tx, z: tz };
      }
    }
    return { x: 0, z: 0 };
  }

  const spawnPoint = findSafeOpenPoint(-48, -58, 3.2);

  // 11. Explosive Barrels & Supply Crates (scaled up to match bigger hero & zombies!)
  const barrels = [];
  const crates = [];
  const barrelGeo = new THREE.CylinderGeometry(0.62, 0.62, 1.55, 12);
  const barrelMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.35 });
  const barrelStripeGeo = new THREE.CylinderGeometry(0.64, 0.64, 0.25, 12);
  const barrelStripeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const crateGeo = new THREE.BoxGeometry(1.55, 1.45, 1.55);
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x925e2e, roughness: 0.84 });

  const propSeeds = [
    [spawnPoint.x + 12, spawnPoint.z + 5],
    [spawnPoint.x - 13, spawnPoint.z + 11],
    [spawnPoint.x + 7, spawnPoint.z - 16],
    [spawnPoint.x - 17, spawnPoint.z - 13]
  ];
  for (let i = 0; i < majorRoadPoints.length; i += 6) propSeeds.push(majorRoadPoints[i]);
  for (const lm of mapData.landmarks) propSeeds.push([lm.x + 8, lm.z + 6], [lm.x - 9, lm.z - 5]);

  for (let i = 0; i < propSeeds.length && barrels.length < 36; i++) {
    const [sx, sz] = propSeeds[i];
    const pt = findSafeOpenPoint(sx + (Math.random() - 0.5) * 14, sz + (Math.random() - 0.5) * 14, 2.4);
    if (Math.hypot(pt.x - spawnPoint.x, pt.z - spawnPoint.z) < 7) continue;
    if (i % 2 === 0) {
      const grp = new THREE.Group();
      grp.position.set(pt.x, 0.78, pt.z);
      const body = new THREE.Mesh(barrelGeo, barrelMat); body.castShadow = true;
      grp.add(body, new THREE.Mesh(barrelStripeGeo, barrelStripeMat));
      worldGroup.add(grp);
      barrels.push({ x: pt.x, z: pt.z, r: 0.85, hp: 30, exploded: false, mesh: grp });
    } else {
      const mesh = new THREE.Mesh(crateGeo, crateMat);
      mesh.position.set(pt.x, 0.72, pt.z);
      mesh.rotation.y = Math.random() * Math.PI;
      mesh.castShadow = true; mesh.receiveShadow = true;
      worldGroup.add(mesh);
      crates.push({ x: pt.x, z: pt.z, r: 1.05, hp: 45, mesh });
    }
  }

  // 12. Parked Cars along Žirmūnai streets & courtyards
  const carColors = [0x475569, 0x64748b, 0x7f1d1d, 0x1e3a5f, 0x365314, 0x334155];
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 10);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });

  for (let i = 3; i < majorRoadPoints.length && parkedCars.length < 30; i += 9) {
    const [rx, rz] = majorRoadPoints[i];
    const pt = findSafeOpenPoint(rx + (Math.random() - 0.5) * 12, rz + (Math.random() - 0.5) * 12, 3.0);
    if (Math.hypot(pt.x - spawnPoint.x, pt.z - spawnPoint.z) < 11) continue;
    const car = new THREE.Group();
    const col = carColors[i % carColors.length];
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.82, 4.35), new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.55 }));
    body.position.y = 0.68; body.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.68, 2.25), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.18, metalness: 0.75 }));
    cabin.position.set(0, 1.34, -0.18); cabin.castShadow = true;
    car.add(body, cabin);
    for (const [wx, wz] of [[-0.98, 1.35], [0.98, 1.35], [-0.98, -1.35], [0.98, -1.35]]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat); w.rotation.z = Math.PI / 2; w.position.set(wx, 0.32, wz);
      car.add(w);
    }
    car.position.set(pt.x, 0, pt.z);
    car.rotation.y = (i * 0.9) % Math.PI;
    worldGroup.add(car);
    parkedCars.push({ x: pt.x, z: pt.z, r: 1.75 });
  }

  function updateBuildingCutaway(cameraPos, playerPos, dt) {
    for (const b of buildingMeshes) {
      if (b.height < 6) continue;
      const [cx, cz] = closestPointOnSegment(b.cx, b.cz, cameraPos.x, cameraPos.z, playerPos.x, playerPos.z);
      const distToRay = Math.hypot(b.cx - cx, b.cz - cz);
      const halfSpan = Math.max(b.maxX - b.minX, b.maxZ - b.minZ) * 0.55;
      const distPlayer = Math.hypot(b.cx - playerPos.x, b.cz - playerPos.z);
      const blocksView = distToRay < halfSpan + 4.0 && distPlayer < 48 && (Math.hypot(cx - playerPos.x, cz - playerPos.z) > 3.0);
      const target = blocksView ? 0.24 : 1.0;
      const cur = b.wallMat.opacity;
      if (Math.abs(cur - target) > 0.01) {
        const next = cur + (target - cur) * Math.min(1, dt * 10);
        b.wallMat.opacity = next; b.roofMat.opacity = next;
        b.wallMat.depthWrite = next > 0.85; b.roofMat.depthWrite = next > 0.85;
      }
    }
  }

  return {
    mapData, spawnPoint, homeTarget, lampPositions, buildingColliders,
    barrels, crates, parkedCars,
    isInsideAnyBuilding, resolveBuildingCollisions, findSafeOpenPoint,
    paintBlood, paintScorch, clearDecals, flushDecals,
    updateBuildingCutaway, setNightGlowFactor, updatePlaqueScales
  };
}
