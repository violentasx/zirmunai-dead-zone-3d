import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d') };
}

function finalizeTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// High-resolution 1024px Žirmūnai architectural facade + matching Bump Map + Night Emissive Window Map
function createFacadeSet(style) {
  const S = 1024;
  const { c, ctx } = makeCanvas(S, S);
  const { c: bc, ctx: bctx } = makeCanvas(S, S);
  const { c: ec, ctx: ectx } = makeCanvas(S, S);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, S, S);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, S, S);

  const addPlasterGrain = (count, alphaLight, alphaDark, bumpAlpha = 0.08) => {
    for (let i = 0; i < count; i++) {
      const x = Math.random() * S, y = Math.random() * S, sz = 2 + Math.random() * 4;
      ctx.fillStyle = i % 2 ? `rgba(255,255,255,${alphaLight})` : `rgba(45,35,25,${alphaDark})`;
      ctx.fillRect(x, y, sz, sz);
      bctx.fillStyle = i % 2 ? `rgba(255,255,255,${bumpAlpha})` : `rgba(0,0,0,${bumpAlpha})`;
      bctx.fillRect(x, y, sz, sz);
    }
  };

  if (style === 'panel_renovated') {
    // Renovated 5-story Žirmūnai block: textured cream stucco + terracotta accent bands + dark granite plinth
    ctx.fillStyle = '#e2d4bc';
    ctx.fillRect(0, 0, S, S);
    addPlasterGrain(6000, 0.06, 0.05, 0.14);

    // Subtle vertical insulation panel seams
    ctx.strokeStyle = 'rgba(70,55,40,0.12)'; ctx.lineWidth = 2;
    bctx.strokeStyle = 'rgba(0,0,0,0.22)'; bctx.lineWidth = 3;
    for (let x = 0; x < S; x += 256) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke();
      bctx.beginPath(); bctx.moveTo(x, 0); bctx.lineTo(x, S); bctx.stroke();
    }
    // Terracotta decorative bands
    ctx.fillStyle = '#c48652';
    ctx.fillRect(0, 464, S, 82);
    ctx.fillRect(0, 910, S, 46);
    // Dark stone plinth with basement vents
    ctx.fillStyle = '#4f3b2f';
    ctx.fillRect(0, 956, S, 68);
    bctx.fillStyle = '#a8a8a8';
    bctx.fillRect(0, 956, S, 68);
    for (let vx = 80; vx < S; vx += 256) {
      ctx.fillStyle = '#181c20';
      ctx.fillRect(vx, 976, 68, 28);
      bctx.fillStyle = '#202020';
      bctx.fillRect(vx, 976, 68, 28);
    }
    // Iconic Žirmūnai white perforated concrete stairwell lattice on left bay
    ctx.fillStyle = '#edf2f7';
    ctx.fillRect(16, 28, 52, 880);
    bctx.fillStyle = '#d0d0d0';
    bctx.fillRect(16, 28, 52, 880);
    for (let gy = 48; gy < 885; gy += 36) {
      ctx.fillStyle = '#1f2937'; ctx.fillRect(24, gy, 36, 18);
      bctx.fillStyle = '#181818'; bctx.fillRect(24, gy, 36, 18);
    }
  } else if (style === 'panel_soviet') {
    // 1960s Žirmūnai concrete panel blocks with recessed mortar joints & weathering streaks
    ctx.fillStyle = '#b4bcc0';
    ctx.fillRect(0, 0, S, S);
    addPlasterGrain(8000, 0.06, 0.08, 0.2);

    ctx.strokeStyle = 'rgba(35, 42, 48, 0.65)'; ctx.lineWidth = 6;
    bctx.strokeStyle = '#202020'; bctx.lineWidth = 8;
    for (let y = 0; y < S; y += 256) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
      bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(S, y); bctx.stroke();
    }
    for (let x = 0; x < S; x += 256) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke();
      bctx.beginPath(); bctx.moveTo(x, 0); bctx.lineTo(x, S); bctx.stroke();
    }
  } else if (style === 'tower_9') {
    // Unrenovated 9-story Soviet towers (Žirmūnų g. 117, 121, 123, 149): exposed-aggregate concrete + recessed loggias
    ctx.fillStyle = '#97a0a6';
    ctx.fillRect(0, 0, S, S);
    addPlasterGrain(9000, 0.06, 0.09, 0.24);

    ctx.strokeStyle = 'rgba(26,32,38,0.72)'; ctx.lineWidth = 6;
    bctx.strokeStyle = '#181818'; bctx.lineWidth = 8;
    for (let y = 0; y < S; y += 170) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
      bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(S, y); bctx.stroke();
    }
    for (let x = 0; x < S; x += 256) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke();
      bctx.beginPath(); bctx.moveTo(x, 0); bctx.lineTo(x, S); bctx.stroke();
    }
  } else if (style === 'vesk_dark') {
    // VESK Žirmūnų g. 143: brushed anthracite metal panels + reflective horizontal ribbon glazing
    ctx.fillStyle = '#313942';
    ctx.fillRect(0, 0, S, S);
    addPlasterGrain(3500, 0.03, 0.04, 0.08);
    // Cladding grid lines
    bctx.strokeStyle = '#404040'; bctx.lineWidth = 4;
    for (let x = 0; x < S; x += 128) { bctx.beginPath(); bctx.moveTo(x, 0); bctx.lineTo(x, S); bctx.stroke(); }

    for (let row = 0; row < 4; row++) {
      const y = row * 256 + 52;
      const g = ctx.createLinearGradient(0, y, 0, y + 132);
      g.addColorStop(0, '#274c6b'); g.addColorStop(0.5, '#172e42'); g.addColorStop(1, '#0c1824');
      ctx.fillStyle = g; ctx.fillRect(12, y, S - 24, 132);
      bctx.fillStyle = '#303030'; bctx.fillRect(12, y, S - 24, 132);
      for (let col = 0; col < 6; col++) {
        const wx = 24 + col * 164;
        if ((row * 7 + col * 3) % 4 === 0) {
          ectx.fillStyle = '#ffcf70';
          ectx.fillRect(wx + 8, y + 12, 140, 108);
        }
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 6; ctx.strokeRect(wx, y, 156, 132);
        bctx.strokeStyle = '#c8c8c8'; bctx.lineWidth = 6; bctx.strokeRect(wx, y, 156, 132);
      }
    }
    ctx.fillStyle = '#9a5b32'; ctx.fillRect(380, 904, 264, 120);
    return {
      map: finalizeTex(c, 0.065, 0.065, true),
      bumpMap: finalizeTex(bc, 0.065, 0.065, false),
      emissiveMap: finalizeTex(ec, 0.065, 0.065, true)
    };
  } else if (style === 'vianor_blue') {
    ctx.fillStyle = '#1d4d8a'; ctx.fillRect(0, 0, S, S);
    for (let x = 0; x < S; x += 18) {
      ctx.fillStyle = x % 36 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.16)';
      ctx.fillRect(x, 0, 8, S);
      bctx.fillStyle = x % 36 === 0 ? '#b8b8b8' : '#484848';
      bctx.fillRect(x, 0, 8, S);
    }
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, S, 136);
    ctx.fillStyle = '#f97316'; ctx.font = 'bold 92px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('VIANOR', 512, 102);
    for (let gx = 80; gx < 940; gx += 300) {
      ctx.fillStyle = '#1e293b'; ctx.fillRect(gx, 500, 220, 520);
      bctx.fillStyle = '#242424'; bctx.fillRect(gx, 500, 220, 520);
    }
    return {
      map: finalizeTex(c, 0.065, 0.065, true),
      bumpMap: finalizeTex(bc, 0.065, 0.065, false),
      emissiveMap: finalizeTex(ec, 0.065, 0.065, true)
    };
  } else if (style === 'arena_metal') {
    ctx.fillStyle = '#3a4452'; ctx.fillRect(0, 0, S, S);
    for (let x = 0; x < S; x += 22) {
      ctx.fillStyle = x % 44 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.13)';
      ctx.fillRect(x, 0, 9, S);
      bctx.fillStyle = x % 44 === 0 ? '#a8a8a8' : '#585858';
      bctx.fillRect(x, 0, 9, S);
    }
    ctx.fillStyle = '#1b2636'; ctx.fillRect(0, 660, S, 300);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.30)'; ctx.fillRect(48, 704, S - 96, 216);
    ectx.fillStyle = '#38bdf8'; ectx.fillRect(56, 712, S - 112, 200);
    return {
      map: finalizeTex(c, 0.065, 0.065, true),
      bumpMap: finalizeTex(bc, 0.065, 0.065, false),
      emissiveMap: finalizeTex(ec, 0.065, 0.065, true)
    };
  } else if (style === 'commercial') {
    ctx.fillStyle = '#cbd2d7'; ctx.fillRect(0, 0, S, S);
    addPlasterGrain(4500, 0.05, 0.05, 0.12);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 572, S, 452);
    for (let x = 36; x < 980; x += 192) {
      ctx.fillStyle = '#2d4459'; ctx.fillRect(x, 628, 156, 324);
      bctx.fillStyle = '#323232'; bctx.fillRect(x, 628, 156, 324);
      ectx.fillStyle = '#fde047'; ectx.fillRect(x + 8, 640, 140, 300);
    }
    ctx.fillStyle = '#15803d'; ctx.fillRect(0, 500, S, 72);
    ctx.fillStyle = '#253545'; ctx.fillRect(32, 136, S - 64, 244);
    bctx.fillStyle = '#343434'; bctx.fillRect(32, 136, S - 64, 244);
    return {
      map: finalizeTex(c, 0.065, 0.065, true),
      bumpMap: finalizeTex(bc, 0.065, 0.065, false),
      emissiveMap: finalizeTex(ec, 0.065, 0.065, true)
    };
  } else if (style === 'institution_brick') {
    // Detailed brick pattern with mortar joints in bump map!
    ctx.fillStyle = '#be9670'; ctx.fillRect(0, 0, S, S);
    for (let row = 0; row < 64; row++) {
      const y = row * 16;
      const off = (row % 2) * 24;
      for (let x = -24; x < S; x += 48) {
        const shade = ((row * 13 + x * 7) % 5) * 6 - 12;
        ctx.fillStyle = `rgb(${186 + shade}, ${142 + shade}, ${106 + shade})`;
        ctx.fillRect(x + off + 2, y + 2, 44, 12);
        bctx.fillStyle = '#b0b0b0';
        bctx.fillRect(x + off + 2, y + 2, 44, 12);
      }
    }
  } else {
    ctx.fillStyle = '#68737d'; ctx.fillRect(0, 0, S, S);
    addPlasterGrain(4000, 0.05, 0.07, 0.16);
    for (let x = 44; x < 980; x += 248) {
      ctx.fillStyle = '#3d4650'; ctx.fillRect(x, 380, 192, 600);
      ctx.strokeStyle = '#1e242b'; ctx.lineWidth = 10; ctx.strokeRect(x, 380, 192, 600);
      bctx.fillStyle = '#404040'; bctx.fillRect(x, 380, 192, 600);
    }
    return {
      map: finalizeTex(c, 0.065, 0.065, true),
      bumpMap: finalizeTex(bc, 0.065, 0.065, false),
      emissiveMap: finalizeTex(ec, 0.065, 0.065, true)
    };
  }

  // Detailed Residential Apartment Windows, Reflections, Sills, Weathering Streaks & Recessed Loggias
  const rows = style === 'tower_9' ? 6 : 4;
  const cols = 4;
  const rowH = S / rows;
  const colW = S / cols;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const wx = col * colW + 48;
      const wy = r * rowH + 28;
      const ww = colW - 82;
      const wh = rowH - 64;

      // Subtle dark rain weathering streak under sill for realism
      const stain = ctx.createLinearGradient(0, wy + wh, 0, wy + wh + 38);
      stain.addColorStop(0, 'rgba(30,25,20,0.22)');
      stain.addColorStop(1, 'rgba(30,25,20,0)');
      ctx.fillStyle = stain;
      ctx.fillRect(wx - 4, wy + wh + 6, ww + 8, 38);

      // Recessed window shadow + reflective sky glass
      bctx.fillStyle = '#222222';
      bctx.fillRect(wx, wy, ww, wh);

      const wg = ctx.createLinearGradient(wx, wy, wx + ww * 0.4, wy + wh);
      wg.addColorStop(0, '#3a5d7c');
      wg.addColorStop(0.45, '#1e354a');
      wg.addColorStop(1, '#101d29');
      ctx.fillStyle = wg;
      ctx.fillRect(wx, wy, ww, wh);

      // Subtle diagonal glass glare reflection
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.moveTo(wx, wy); ctx.lineTo(wx + ww * 0.55, wy);
      ctx.lineTo(wx, wy + wh * 0.65); ctx.closePath(); ctx.fill();

      // Night lit apartment mask
      const seed = (r * 17 + col * 11 + style.length * 7) % 19;
      if (seed === 2 || seed === 7 || seed === 13 || seed === 16) {
        ectx.fillStyle = seed === 16 ? '#93c5fd' : '#ffcf6b';
        ectx.fillRect(wx + 8, wy + 8, ww - 16, wh - 16);
      }

      // Raised PVC window frame, mullions & protruding sill
      ctx.strokeStyle = style === 'panel_renovated' ? '#f8fafc' : '#64748b';
      ctx.lineWidth = 8;
      ctx.strokeRect(wx, wy, ww, wh);
      ctx.beginPath();
      ctx.moveTo(wx + ww * 0.5, wy); ctx.lineTo(wx + ww * 0.5, wy + wh);
      ctx.moveTo(wx, wy + wh * 0.34); ctx.lineTo(wx + ww, wy + wh * 0.34);
      ctx.stroke();

      bctx.strokeStyle = '#d8d8d8'; bctx.lineWidth = 8;
      bctx.strokeRect(wx, wy, ww, wh);
      // Metal window sill
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(wx - 8, wy + wh, ww + 16, 10);
      bctx.fillStyle = '#f0f0f0'; bctx.fillRect(wx - 8, wy + wh, ww + 16, 10);

      // Recessed Soviet loggia / balcony railing on alternating bays
      if ((style === 'tower_9' || style === 'panel_soviet') && col % 2 === 1) {
        ctx.fillStyle = '#7b848c';
        ctx.fillRect(wx - 14, wy + wh * 0.56, ww + 28, wh * 0.46);
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 5;
        ctx.strokeRect(wx - 14, wy + wh * 0.56, ww + 28, wh * 0.46);
        bctx.fillStyle = '#dcdcdc';
        bctx.fillRect(wx - 14, wy + wh * 0.56, ww + 28, wh * 0.46);
      }
    }
  }

  return {
    map: finalizeTex(c, 0.065, 0.065, true),
    bumpMap: finalizeTex(bc, 0.065, 0.065, false),
    emissiveMap: finalizeTex(ec, 0.065, 0.065, true)
  };
}

// Realistic Tar-Paper & Gravel Bitumen Roof (Color + Bump)
function createRoofSet() {
  const { c, ctx } = makeCanvas(512, 512);
  const { c: bc, ctx: bctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#4a525b'; ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, 512, 512);

  // Tar-paper roll strips
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = (y / 64) % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, y, 512, 64);
    ctx.strokeStyle = 'rgba(15,18,22,0.4)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    bctx.strokeStyle = '#404040'; bctx.lineWidth = 4;
    bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(512, y); bctx.stroke();
  }
  // Gravel aggregate grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(x, y, 3, 3);
    bctx.fillStyle = i % 2 ? '#a4a4a4' : '#5c5c5c';
    bctx.fillRect(x, y, 3, 3);
  }
  return { map: finalizeTex(c, 0.08, 0.08, true), bumpMap: finalizeTex(bc, 0.08, 0.08, false) };
}

// Realistic Coarse Vilnius Asphalt with Aggregate Grit & Subtle Tar Cracks (Color + Bump)
function createAsphaltSet() {
  const { c, ctx } = makeCanvas(512, 512);
  const { c: bc, ctx: bctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#3d454f'; ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, 512, 512);

  // Tire wear tracks
  ctx.fillStyle = 'rgba(15,20,25,0.16)';
  ctx.fillRect(90, 0, 95, 512);
  ctx.fillRect(320, 0, 95, 512);

  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(235,240,245,0.08)' : 'rgba(10,14,18,0.14)';
    ctx.fillRect(x, y, 2, 2);
    bctx.fillStyle = i % 2 ? '#a8a8a8' : '#585858';
    bctx.fillRect(x, y, 2, 2);
  }
  // Subtle sealed tar cracks
  ctx.strokeStyle = 'rgba(14,17,21,0.55)'; ctx.lineWidth = 2;
  bctx.strokeStyle = '#303030'; bctx.lineWidth = 3;
  for (let k = 0; k < 5; k++) {
    let cx = Math.random() * 512, cy = Math.random() * 512;
    ctx.beginPath(); bctx.beginPath();
    ctx.moveTo(cx, cy); bctx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) {
      cx += (Math.random() - 0.5) * 65; cy += (Math.random() - 0.5) * 65;
      ctx.lineTo(cx, cy); bctx.lineTo(cx, cy);
    }
    ctx.stroke(); bctx.stroke();
  }
  return { map: finalizeTex(c, 22, 22, true), bumpMap: finalizeTex(bc, 22, 22, false) };
}

// Concrete Interlocking Sidewalk Pavers (Color + Bump)
function createPaverSet() {
  const { c, ctx } = makeCanvas(256, 256);
  const { c: bc, ctx: bctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#8b949e'; ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#b4b4b4'; bctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      const v = ((x * 7 + y * 13) % 5) * 4 - 8;
      ctx.fillStyle = `rgb(${139 + v}, ${147 + v}, ${155 + v})`;
      ctx.fillRect(x + 2, y + 2, 28, 28);
      bctx.strokeStyle = '#383838'; bctx.lineWidth = 3;
      bctx.strokeRect(x + 1, y + 1, 30, 30);
    }
  }
  return { map: finalizeTex(c, 10, 10, true), bumpMap: finalizeTex(bc, 10, 10, false) };
}

// Lush Natural Žirmūnai Grass & Moss Meadow (Color + Bump)
function createGrassSet() {
  const { c, ctx } = makeCanvas(512, 512);
  const { c: bc, ctx: bctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#395a33'; ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#787878'; bctx.fillRect(0, 0, 512, 512);

  // Organic soil & lush meadow patches
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * 512, y = Math.random() * 512, r = 20 + Math.random() * 60;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const col = i % 3 === 0 ? 'rgba(78, 122, 56, 0.24)' : i % 3 === 1 ? 'rgba(34, 62, 29, 0.26)' : 'rgba(92, 82, 48, 0.16)';
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Fine grass blades
  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(138, 186, 88, 0.24)' : i % 3 === 1 ? 'rgba(24, 52, 22, 0.28)' : 'rgba(176, 168, 92, 0.14)';
    ctx.fillRect(x, y, 2, 6);
    bctx.fillStyle = i % 2 ? '#a6a6a6' : '#525252';
    bctx.fillRect(x, y, 2, 6);
  }
  return { map: finalizeTex(c, 52, 52, true), bumpMap: finalizeTex(bc, 52, 52, false) };
}

// Mowed Football Stadium Turf with alternating grass stripes!
function createPitchTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f8242' : '#287239';
    ctx.fillRect(i * 32, 0, 32, 512);
  }
  for (let i = 0; i < 6000; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 4);
  }
  return finalizeTex(c, 3, 3, true);
}

// Granite Cobblestones for Verkių g. Roundabout (Color + Bump)
function createCobbleSet() {
  const { c, ctx } = makeCanvas(256, 256);
  const { c: bc, ctx: bctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#484f57'; ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#282828'; bctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 22) {
    const off = ((y / 22) % 2) * 11;
    for (let x = -11; x < 256; x += 22) {
      const sh = ((x * 7 + y * 13) % 5) * 7 - 14;
      ctx.fillStyle = `rgb(${115 + sh}, ${122 + sh}, ${130 + sh})`;
      ctx.beginPath(); ctx.roundRect(x + off + 2, y + 2, 18, 18, 4); ctx.fill();
      bctx.fillStyle = '#d4d4d4';
      bctx.beginPath(); bctx.roundRect(x + off + 2, y + 2, 18, 18, 4); bctx.fill();
    }
  }
  return { map: finalizeTex(c, 6, 6, true), bumpMap: finalizeTex(bc, 6, 6, false) };
}

// --- REALISTIC TREE BARK & LAYERED FOLIAGE TEXTURES ---
export function createTreeMaterialSets() {
  // 1. Dark Bark (Linden / Oak / Maple / Pine)
  const { c: barkC, ctx: barkCtx } = makeCanvas(256, 256);
  const { c: barkB, ctx: barkBctx } = makeCanvas(256, 256);
  barkCtx.fillStyle = '#4a3626'; barkCtx.fillRect(0, 0, 256, 256);
  barkBctx.fillStyle = '#707070'; barkBctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    const w = 2 + Math.random() * 5, h = 24 + Math.random() * 75;
    barkCtx.fillStyle = i % 3 === 0 ? 'rgba(28,18,12,0.58)' : i % 3 === 1 ? 'rgba(112,86,62,0.38)' : 'rgba(65,55,40,0.32)';
    barkCtx.fillRect(x, y, w, h);
    barkBctx.fillStyle = i % 2 ? '#2c2c2c' : '#c4c4c4';
    barkBctx.fillRect(x, y, w, h);
  }
  const barkMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(barkC, 1, 2, true),
    bumpMap: finalizeTex(barkB, 1, 2, false),
    bumpScale: 0.25,
    roughness: 0.94
  });

  // 2. Authentic Lithuanian White Birch Bark (Beržas!)
  const { c: birchC, ctx: birchCtx } = makeCanvas(256, 256);
  birchCtx.fillStyle = '#e5e7eb'; birchCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 240; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    birchCtx.fillStyle = i % 4 === 0 ? '#1f2937' : '#4b5563';
    birchCtx.fillRect(x, y, 10 + Math.random() * 28, 2 + Math.random() * 5);
  }
  const birchBarkMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(birchC, 1, 2, true),
    bumpMap: finalizeTex(barkB, 1, 2, false),
    bumpScale: 0.16,
    roughness: 0.88
  });

  // 3. Detailed Leaf-Cluster Deciduous Foliage Texture (Color + Bump)
  const { c: leafC, ctx: leafCtx } = makeCanvas(512, 512);
  const { c: leafB, ctx: leafBctx } = makeCanvas(512, 512);
  leafCtx.fillStyle = '#244d28'; leafCtx.fillRect(0, 0, 512, 512);
  leafBctx.fillStyle = '#404040'; leafBctx.fillRect(0, 0, 512, 512);
  const leafColors = ['#1b3f20', '#2b5e2e', '#387536', '#4a8c3f', '#63a348', '#204523'];
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    const rx = 5 + Math.random() * 10, ry = 3 + Math.random() * 6, a = Math.random() * Math.PI;
    leafCtx.fillStyle = leafColors[i % leafColors.length];
    leafCtx.beginPath(); leafCtx.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); leafCtx.fill();
    leafBctx.fillStyle = i % 2 ? '#c8c8c8' : '#7a7a7a';
    leafBctx.beginPath(); leafBctx.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); leafBctx.fill();
  }
  const leafMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(leafC, 2, 2, true),
    bumpMap: finalizeTex(leafB, 2, 2, false),
    bumpScale: 0.35,
    roughness: 0.86,
    metalness: 0.02
  });

  // 4. Detailed Pine / Spruce Needle Texture (Color + Bump)
  const { c: pineC, ctx: pineCtx } = makeCanvas(512, 512);
  const { c: pineB, ctx: pineBctx } = makeCanvas(512, 512);
  pineCtx.fillStyle = '#153420'; pineCtx.fillRect(0, 0, 512, 512);
  pineBctx.fillStyle = '#404040'; pineBctx.fillRect(0, 0, 512, 512);
  const pineCols = ['#122d1b', '#1c4428', '#255632', '#2e663a', '#0f2616'];
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    const a = (Math.random() - 0.5) * 1.1;
    pineCtx.strokeStyle = pineCols[i % pineCols.length];
    pineCtx.lineWidth = 2.5;
    pineCtx.beginPath(); pineCtx.moveTo(x, y); pineCtx.lineTo(x + Math.sin(a) * 14, y + Math.cos(a) * 14); pineCtx.stroke();
    pineBctx.strokeStyle = i % 2 ? '#c0c0c0' : '#686868';
    pineBctx.lineWidth = 2.5;
    pineBctx.beginPath(); pineBctx.moveTo(x, y); pineBctx.lineTo(x + Math.sin(a) * 14, y + Math.cos(a) * 14); pineBctx.stroke();
  }
  const pineMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(pineC, 2, 2, true),
    bumpMap: finalizeTex(pineB, 2, 2, false),
    bumpScale: 0.38,
    roughness: 0.9,
    metalness: 0.02
  });

  return { barkMat, birchBarkMat, leafMat, pineMat };
}

// Iconic Vilnius Blue-and-White Enamel Street Address Plaque texture
export function createVilniusAddressPlaqueTexture(streetName, houseNumber) {
  const { c, ctx } = makeCanvas(256, 160);
  ctx.fillStyle = '#153a7a';
  ctx.beginPath(); ctx.roundRect(4, 4, 248, 152, 14); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.roundRect(12, 12, 232, 136, 9); ctx.stroke();

  ctx.fillStyle = '#dbeafe';
  ctx.font = 'bold 24px "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText((streetName || 'ŽIRMŪNŲ G.').toUpperCase(), 128, 44);

  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(30, 66); ctx.lineTo(226, 66); ctx.stroke();

  ctx.fillStyle = '#ffffff';
  const numStr = String(houseNumber || '?');
  ctx.font = `900 ${numStr.length > 4 ? 54 : 68}px "Segoe UI", sans-serif`;
  ctx.fillText(numStr, 128, 110);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createBuildingMaterials() {
  const roofSet = createRoofSet();
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofSet.map,
    bumpMap: roofSet.bumpMap,
    bumpScale: 0.14,
    roughness: 0.9,
    metalness: 0.06,
    transparent: true,
    opacity: 1
  });

  const styles = [
    'panel_renovated', 'panel_soviet', 'tower_9',
    'vesk_dark', 'vianor_blue', 'arena_metal',
    'commercial', 'institution_brick', 'garage'
  ];

  const wallMats = {};
  for (const s of styles) {
    const set = createFacadeSet(s);
    wallMats[s] = new THREE.MeshStandardMaterial({
      map: set.map,
      bumpMap: set.bumpMap,
      bumpScale: s === 'vesk_dark' ? 0.12 : 0.22,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: set.emissiveMap,
      emissiveIntensity: 0.0,
      roughness: s === 'vesk_dark' || s === 'arena_metal' || s === 'vianor_blue' ? 0.45 : 0.84,
      metalness: s === 'arena_metal' || s === 'vianor_blue' ? 0.38 : 0.08,
      transparent: true,
      opacity: 1
    });
  }

  return {
    roofMat,
    wallMats,
    asphaltSet: createAsphaltSet(),
    paverSet: createPaverSet(),
    grassSet: createGrassSet(),
    cobbleSet: createCobbleSet(),
    pitchTex: createPitchTexture(),
    treeMats: createTreeMaterialSets()
  };
}
