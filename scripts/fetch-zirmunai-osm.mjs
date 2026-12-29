import fs from 'node:fs';
import path from 'node:path';

// Exact northern Žirmūnai bounding box matching Screenshot 2026-12-29 000022.png
const BOUNDS = {
  south: 54.7210,
  west: 25.2928,
  north: 54.7284,
  east: 25.3056
};

const CENTER_LAT = (BOUNDS.south + BOUNDS.north) / 2;
const CENTER_LON = (BOUNDS.west + BOUNDS.east) / 2;
const METERS_PER_DEG_LAT = 111320;
const METERS_PER_DEG_LON = 111320 * Math.cos((CENTER_LAT * Math.PI) / 180);

function toLocal(lat, lon) {
  const x = (lon - CENTER_LON) * METERS_PER_DEG_LON;
  // North is -Z in Three.js so East is +X and South is +Z (standard map orientation!)
  const z = -(lat - CENTER_LAT) * METERS_PER_DEG_LAT;
  return [Number(x.toFixed(2)), Number(z.toFixed(2))];
}

const query = `
[out:json][timeout:35];
(
  way["building"](${BOUNDS.south},${BOUNDS.west},${BOUNDS.north},${BOUNDS.east});
  relation["building"](${BOUNDS.south},${BOUNDS.west},${BOUNDS.north},${BOUNDS.east});
  way["highway"](${BOUNDS.south},${BOUNDS.west},${BOUNDS.north},${BOUNDS.east});
  way["leisure"~"pitch|park|playground|sports_centre|track"](${BOUNDS.south},${BOUNDS.west},${BOUNDS.north},${BOUNDS.east});
  way["landuse"~"grass|forest|meadow|recreation_ground"](${BOUNDS.south},${BOUNDS.west},${BOUNDS.north},${BOUNDS.east});
  way["natural"~"wood|water"](${BOUNDS.south},${BOUNDS.west},${BOUNDS.north},${BOUNDS.east});
  way["amenity"="parking"](${BOUNDS.south},${BOUNDS.west},${BOUNDS.north},${BOUNDS.east});
  node["highway"="bus_stop"](${BOUNDS.south},${BOUNDS.west},${BOUNDS.north},${BOUNDS.east});
  node["natural"="tree"](${BOUNDS.south},${BOUNDS.west},${BOUNDS.north},${BOUNDS.east});
  node["name"](${BOUNDS.south},${BOUNDS.west},${BOUNDS.north},${BOUNDS.east});
);
out body;
>;
out skel qt;
`;

const OSM_MAP_URL = `https://api.openstreetmap.org/api/0.6/map.json?bbox=${BOUNDS.west},${BOUNDS.south},${BOUNDS.east},${BOUNDS.north}`;

const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter'
];

async function fetchOSM() {
  try {
    console.log(`Querying OpenStreetMap API: ${OSM_MAP_URL} ...`);
    const res = await fetch(OSM_MAP_URL, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'ZirmunaiDeadZone3D/1.0 (local game dev map builder)'
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.elements && json.elements.length > 50) {
      console.log(`Success from OSM API! Received ${json.elements.length} elements.`);
      return json;
    }
  } catch (err) {
    console.warn(`OSM map.json failed: ${err.message}`);
  }

  let lastErr = null;
  for (const url of ENDPOINTS) {
    try {
      console.log(`Querying ${url} ...`);
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json',
          'User-Agent': 'ZirmunaiDeadZone3D/1.0 (local game dev map builder)'
        },
        body: 'data=' + encodeURIComponent(query)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.elements && json.elements.length > 50) {
        console.log(`Success! Received ${json.elements.length} OSM elements.`);
        return json;
      }
      throw new Error('Too few OSM elements returned');
    } catch (err) {
      console.warn(`Failed on ${url}: ${err.message}`);
      lastErr = err;
    }
  }
  throw lastErr;
}

function classifyBuildingStyle(tags, area) {
  const levels = parseFloat(tags['building:levels']) || 0;
  const heightTag = parseFloat(tags['height']) || 0;
  const bType = tags.building || 'yes';
  const name = (tags.name || '').toLowerCase();

  let stories = levels;
  if (!stories && heightTag > 0) stories = Math.max(1, Math.round(heightTag / 3.1));
  if (!stories) {
    if (bType === 'apartments' || bType === 'residential') stories = area > 900 ? 5 : 5;
    else if (bType === 'school' || bType === 'college') stories = 4;
    else if (bType === 'kindergarten') stories = 2;
    else if (bType === 'commercial' || bType === 'retail') stories = 2;
    else if (bType === 'garage' || bType === 'garages' || bType === 'shed' || bType === 'roof') stories = 1;
    else if (area > 2200) stories = 2; // Padel arena / warehouse
    else if (area < 140) stories = 1;
    else stories = 5;
  }

  let height = heightTag > 0 ? heightTag : stories * 3.1 + 1.1;
  // Cap height slightly for clean isometric readability while preserving real 5 vs 9 vs 2 story proportions
  height = Math.max(3.5, Math.min(31, height));

  let style = 'panel_renovated';
  if (name.includes('vesk') || name.includes('profesin') || bType === 'college') style = 'vesk_dark';
  else if (name.includes('padel') || (area > 2200 && stories <= 2)) style = 'arena_metal';
  else if (bType === 'school' || bType === 'kindergarten' || name.includes('pasaka') || name.includes('pliateryt')) style = 'institution_brick';
  else if (bType === 'commercial' || bType === 'retail' || name.includes('iki') || name.includes('grūst')) style = 'commercial';
  else if (stories >= 8) style = 'tower_9';
  else if (stories <= 1) style = 'garage';
  else style = Math.random() < 0.72 ? 'panel_renovated' : 'panel_soviet';

  return { height: Number(height.toFixed(1)), stories, style };
}

function polygonArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) * 0.5;
}

async function main() {
  const data = await fetchOSM();
  const nodes = new Map();
  for (const el of data.elements) {
    if (el.type === 'node') nodes.set(el.id, el);
  }

  const buildings = [];
  const roads = [];
  const areas = []; // parks, pitches, parking, forest
  const busStops = [];
  const trees = [];
  const landmarks = [];

  for (const el of data.elements) {
    const tags = el.tags || {};
    if (el.type === 'node') {
      const [x, z] = toLocal(el.lat, el.lon);
      if (tags.highway === 'bus_stop') {
        busStops.push({ x, z, name: tags.name || 'Stotelė' });
      } else if (tags.natural === 'tree') {
        trees.push([x, z]);
      } else if (tags.name && (tags.shop || tags.amenity || tags.leisure || tags.office || tags.sport)) {
        landmarks.push({ x, z, name: tags.name, kind: tags.shop || tags.amenity || tags.leisure || 'poi' });
      }
      continue;
    }

    if (el.type !== 'way' || !el.nodes || el.nodes.length < 2) continue;
    const pts = [];
    for (const nid of el.nodes) {
      const n = nodes.get(nid);
      if (n) pts.push(toLocal(n.lat, n.lon));
    }
    if (pts.length < 2) continue;

    if (tags.building) {
      if (pts.length < 3) continue;
      // Remove duplicate closing point
      if (pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
      if (pts.length < 3) continue;
      const area = polygonArea(pts);
      if (area < 12) continue;
      const meta = classifyBuildingStyle(tags, area);
      let cx = 0, cz = 0;
      for (const [px, pz] of pts) { cx += px; cz += pz; }
      cx /= pts.length; cz /= pts.length;
      buildings.push({
        id: el.id,
        name: tags.name || tags['addr:housenumber'] ? `${tags['addr:street'] || ''} ${tags['addr:housenumber'] || ''}`.trim() : '',
        pts,
        cx: Number(cx.toFixed(1)),
        cz: Number(cz.toFixed(1)),
        height: meta.height,
        stories: meta.stories,
        style: meta.style
      });
    } else if (tags.highway) {
      const hw = tags.highway;
      const widthMap = {
        primary: 13, secondary: 12, tertiary: 10.5,
        unclassified: 7.5, residential: 6.5, living_street: 5.0,
        service: 4.2, footway: 2.4, path: 2.0, cycleway: 2.4, track: 3.0, steps: 2.2
      };
      const width = widthMap[hw] || 3.5;
      const isMajor = ['primary', 'secondary', 'tertiary'].includes(hw);
      const isFoot = ['footway', 'path', 'cycleway', 'steps', 'pedestrian'].includes(hw);
      roads.push({
        type: hw,
        name: tags.name || '',
        width,
        isMajor,
        isFoot,
        pts
      });
    } else if (tags.leisure || tags.landuse || tags.natural || tags.amenity === 'parking') {
      if (pts.length < 3) continue;
      let kind = 'grass';
      if (tags.amenity === 'parking') kind = 'parking';
      else if (tags.leisure === 'pitch' || tags.leisure === 'track') kind = 'pitch';
      else if (tags.landuse === 'forest' || tags.natural === 'wood') kind = 'forest';
      else if (tags.natural === 'water') kind = 'water';
      areas.push({ kind, name: tags.name || '', pts });
    }
  }

  // Add key named Žirmūnai landmarks from Google Maps verification so HUD & world labels always show them
  const verifiedLandmarks = [
    { name: 'Grūstė G28 (PARDUOTUVĖ)', lat: 54.72435, lon: 25.30165, kind: 'shop' },
    { name: 'Žirmūnų padelio arena', lat: 54.72505, lon: 25.29745, kind: 'arena' },
    { name: 'VESK (Žirmūnų g. 143)', lat: 54.72328, lon: 25.29672, kind: 'campus' },
    { name: 'FK Viltis / Stadionas', lat: 54.72575, lon: 25.30255, kind: 'boss_zone' },
    { name: 'Iki Šaltinėlis / Stotelė', lat: 54.72527, lon: 25.29865, kind: 'shop' },
    { name: 'Pasaka', lat: 54.72455, lon: 25.29955, kind: 'yard' },
    { name: 'Verkių g. žiedas', lat: 54.72183, lon: 25.29597, kind: 'evac' }
  ].map((l) => {
    const [x, z] = toLocal(l.lat, l.lon);
    return { x, z, name: l.name, kind: l.kind };
  });

  const worldWidth = Number(((BOUNDS.east - BOUNDS.west) * METERS_PER_DEG_LON).toFixed(1));
  const worldDepth = Number(((BOUNDS.north - BOUNDS.south) * METERS_PER_DEG_LAT).toFixed(1));

  const out = {
    meta: {
      location: 'Šiaurės Žirmūnai, Vilnius, Lithuania',
      bounds: BOUNDS,
      center: { lat: CENTER_LAT, lon: CENTER_LON },
      width: worldWidth,
      depth: worldDepth,
      generatedAt: new Date().toISOString()
    },
    buildings,
    roads,
    areas,
    busStops,
    trees,
    landmarks: verifiedLandmarks
  };

  const outDir = path.resolve('public/data');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'zirmunai-map.json');
  fs.writeFileSync(outPath, JSON.stringify(out));
  console.log(`Saved ${outPath}: ${buildings.length} buildings, ${roads.length} roads, ${areas.length} areas, ${busStops.length} bus stops, ${trees.length} trees.`);
}

main().catch((err) => {
  console.error('OSM fetch failed:', err);
  process.exit(1);
});
