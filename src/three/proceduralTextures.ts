import * as THREE from 'three';

export interface ProceduralTextureSet {
  courtyardAlbedo: THREE.CanvasTexture;
  courtyardRoughness: THREE.CanvasTexture;
  courtyardBump: THREE.CanvasTexture;
  limestoneAlbedo: THREE.CanvasTexture;
  limestoneRoughness: THREE.CanvasTexture;
  limestoneBump: THREE.CanvasTexture;
  domeAlbedo: THREE.CanvasTexture;
  domeRoughness: THREE.CanvasTexture;
  domeBump: THREE.CanvasTexture;
  windowAlbedo: THREE.CanvasTexture;
  windowEmissive: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

// Deterministic pseudo-random helper for crisp repeatable procedural materials
function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function createProceduralTextureSet(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, Math.min(maxAnisotropy, 8));

  // ---------------------------------------------------------------------------
  // 1. Travertine / Limestone Ashlar Blockwork (Albedo, Roughness, Bump)
  // ---------------------------------------------------------------------------
  const stoneSize = 512;
  const stoneAlbCanvas = document.createElement('canvas');
  const stoneRghCanvas = document.createElement('canvas');
  const stoneBmpCanvas = document.createElement('canvas');
  stoneAlbCanvas.width = stoneRghCanvas.width = stoneBmpCanvas.width = stoneSize;
  stoneAlbCanvas.height = stoneRghCanvas.height = stoneBmpCanvas.height = stoneSize;

  const sAlb = stoneAlbCanvas.getContext('2d')!;
  const sRgh = stoneRghCanvas.getContext('2d')!;
  const sBmp = stoneBmpCanvas.getContext('2d')!;

  sAlb.fillStyle = '#ddd4c4';
  sAlb.fillRect(0, 0, stoneSize, stoneSize);
  sRgh.fillStyle = '#b8b8b8';
  sRgh.fillRect(0, 0, stoneSize, stoneSize);
  sBmp.fillStyle = '#828282';
  sBmp.fillRect(0, 0, stoneSize, stoneSize);

  const rows = 8;
  const cols = 4;
  const rowH = stoneSize / rows;
  const colW = stoneSize / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + offset;
      const by = r * rowH;
      const seed = r * 31 + c * 17 + 5;
      const tone = (seededRand(seed) - 0.5) * 14;
      const red = Math.round(223 + tone);
      const grn = Math.round(214 + tone * 0.95);
      const blu = Math.round(197 + tone * 0.85);

      sAlb.fillStyle = `rgb(${red}, ${grn}, ${blu})`;
      sAlb.fillRect(bx + 1.5, by + 1.5, colW - 3, rowH - 3);

      // Subtle horizontal travertine sedimentary streaks inside block
      for (let k = 0; k < 5; k++) {
        const sy = by + 4 + seededRand(seed + k * 3) * (rowH - 8);
        sAlb.fillStyle =
          k % 2 === 0 ? 'rgba(255, 252, 245, 0.08)' : 'rgba(130, 118, 96, 0.06)';
        sAlb.fillRect(bx + 3, sy, colW - 6, 1.5);
      }

      const rVal = Math.round(175 + seededRand(seed + 9) * 35);
      sRgh.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      sRgh.fillRect(bx + 1.5, by + 1.5, colW - 3, rowH - 3);

      const bVal = Math.round(134 + (seededRand(seed + 13) - 0.5) * 16);
      sBmp.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      sBmp.fillRect(bx + 1.5, by + 1.5, colW - 3, rowH - 3);
    }

    // Fine mortar seam
    sAlb.fillStyle = 'rgba(128, 118, 102, 0.42)';
    sAlb.fillRect(0, r * rowH, stoneSize, 2);
    sBmp.fillStyle = '#484848';
    sBmp.fillRect(0, r * rowH, stoneSize, 2);
    sRgh.fillStyle = '#e0e0e0';
    sRgh.fillRect(0, r * rowH, stoneSize, 2);
  }

  // Fine mineral grain speckles
  for (let i = 0; i < 3200; i++) {
    const px = seededRand(i * 3.1) * stoneSize;
    const py = seededRand(i * 7.7) * stoneSize;
    const dark = i % 3 === 0;
    sAlb.fillStyle = dark ? 'rgba(90, 80, 64, 0.06)' : 'rgba(255, 250, 240, 0.07)';
    sAlb.fillRect(px, py, 1.5, 1.5);
    sBmp.fillStyle = dark ? 'rgba(95,95,95,0.25)' : 'rgba(165,165,165,0.22)';
    sBmp.fillRect(px, py, 1.5, 1.5);
  }

  const limestoneAlbedo = new THREE.CanvasTexture(stoneAlbCanvas);
  limestoneAlbedo.colorSpace = THREE.SRGBColorSpace;
  limestoneAlbedo.wrapS = limestoneAlbedo.wrapT = THREE.RepeatWrapping;
  limestoneAlbedo.repeat.set(3, 2);
  limestoneAlbedo.anisotropy = aniso;

  const limestoneRoughness = new THREE.CanvasTexture(stoneRghCanvas);
  limestoneRoughness.colorSpace = THREE.NoColorSpace;
  limestoneRoughness.wrapS = limestoneRoughness.wrapT = THREE.RepeatWrapping;
  limestoneRoughness.repeat.set(3, 2);
  limestoneRoughness.anisotropy = aniso;

  const limestoneBump = new THREE.CanvasTexture(stoneBmpCanvas);
  limestoneBump.colorSpace = THREE.NoColorSpace;
  limestoneBump.wrapS = limestoneBump.wrapT = THREE.RepeatWrapping;
  limestoneBump.repeat.set(3, 2);
  limestoneBump.anisotropy = aniso;

  // ---------------------------------------------------------------------------
  // 2. Architectural Standing-Seam Ribbed Dome Cladding (Patinated Deep Slate-Emerald)
  // ---------------------------------------------------------------------------
  const domeSize = 512;
  const domeAlbCanvas = document.createElement('canvas');
  const domeRghCanvas = document.createElement('canvas');
  const domeBmpCanvas = document.createElement('canvas');
  domeAlbCanvas.width = domeRghCanvas.width = domeBmpCanvas.width = domeSize;
  domeAlbCanvas.height = domeRghCanvas.height = domeBmpCanvas.height = domeSize;

  const dAlb = domeAlbCanvas.getContext('2d')!;
  const dRgh = domeRghCanvas.getContext('2d')!;
  const dBmp = domeBmpCanvas.getContext('2d')!;

  // Refined deep architectural verdigris / dark copper-slate patina (no toy green)
  dAlb.fillStyle = '#1b3833';
  dAlb.fillRect(0, 0, domeSize, domeSize);
  dRgh.fillStyle = '#787878';
  dRgh.fillRect(0, 0, domeSize, domeSize);
  dBmp.fillStyle = '#808080';
  dBmp.fillRect(0, 0, domeSize, domeSize);

  const ribCount = 32;
  const ribW = domeSize / ribCount;
  for (let i = 0; i < ribCount; i++) {
    const x = i * ribW;
    const panelGrad = dAlb.createLinearGradient(x, 0, x + ribW, 0);
    panelGrad.addColorStop(0, '#142b27');
    panelGrad.addColorStop(0.14, '#21453e');
    panelGrad.addColorStop(0.5, '#1c3b35');
    panelGrad.addColorStop(0.86, '#224740');
    panelGrad.addColorStop(1, '#122723');
    dAlb.fillStyle = panelGrad;
    dAlb.fillRect(x, 0, ribW, domeSize);

    // Standing seam ridge in bump + specular highlight in roughness
    dBmp.fillStyle = '#d4d4d4';
    dBmp.fillRect(x, 0, 2.2, domeSize);
    dBmp.fillStyle = '#5a5a5a';
    dBmp.fillRect(x + 2.2, 0, 1.5, domeSize);

    dRgh.fillStyle = '#585858';
    dRgh.fillRect(x, 0, 2.2, domeSize);
  }

  // Subtle horizontal sheet overlap rings
  for (let y = 0; y < domeSize; y += 64) {
    dAlb.fillStyle = 'rgba(10, 24, 21, 0.35)';
    dAlb.fillRect(0, y, domeSize, 1.5);
    dBmp.fillStyle = '#606060';
    dBmp.fillRect(0, y, domeSize, 1.5);
  }

  // Subtle metallic weathering micro-variation
  for (let i = 0; i < 1800; i++) {
    const px = seededRand(i * 5.3 + 11) * domeSize;
    const py = seededRand(i * 2.9 + 7) * domeSize;
    dAlb.fillStyle = i % 2 === 0 ? 'rgba(164, 196, 178, 0.04)' : 'rgba(8, 18, 16, 0.05)';
    dAlb.fillRect(px, py, 2, 2);
  }

  const domeAlbedo = new THREE.CanvasTexture(domeAlbCanvas);
  domeAlbedo.colorSpace = THREE.SRGBColorSpace;
  domeAlbedo.wrapS = domeAlbedo.wrapT = THREE.RepeatWrapping;
  domeAlbedo.anisotropy = aniso;

  const domeRoughness = new THREE.CanvasTexture(domeRghCanvas);
  domeRoughness.colorSpace = THREE.NoColorSpace;
  domeRoughness.wrapS = domeRoughness.wrapT = THREE.RepeatWrapping;
  domeRoughness.anisotropy = aniso;

  const domeBump = new THREE.CanvasTexture(domeBmpCanvas);
  domeBump.colorSpace = THREE.NoColorSpace;
  domeBump.wrapS = domeBump.wrapT = THREE.RepeatWrapping;
  domeBump.anisotropy = aniso;

  // ---------------------------------------------------------------------------
  // 3. Courtyard Honed Granite & Travertine Marble Slabs (Albedo, Roughness, Bump)
  // ---------------------------------------------------------------------------
  const tileSize = 512;
  const albCanvas = document.createElement('canvas');
  const rghCanvas = document.createElement('canvas');
  const bmpCanvas = document.createElement('canvas');
  albCanvas.width = rghCanvas.width = bmpCanvas.width = tileSize;
  albCanvas.height = rghCanvas.height = bmpCanvas.height = tileSize;

  const cAlb = albCanvas.getContext('2d')!;
  const cRgh = rghCanvas.getContext('2d')!;
  const cBmp = bmpCanvas.getContext('2d')!;

  cAlb.fillStyle = '#181f1c';
  cAlb.fillRect(0, 0, tileSize, tileSize);
  cRgh.fillStyle = '#5c5c5c';
  cRgh.fillRect(0, 0, tileSize, tileSize);
  cBmp.fillStyle = '#848484';
  cBmp.fillRect(0, 0, tileSize, tileSize);

  const slabGrid = 4;
  const slabStep = tileSize / slabGrid;
  for (let gx = 0; gx < slabGrid; gx++) {
    for (let gy = 0; gy < slabGrid; gy++) {
      const seed = gx * 23 + gy * 41 + 9;
      const isBorderBand = gx === 0 && gy === 0;
      const v = (seededRand(seed) - 0.5) * 10;
      if (isBorderBand) {
        cAlb.fillStyle = '#2c3631';
      } else {
        cAlb.fillStyle = `rgb(${Math.round(25 + v)}, ${Math.round(33 + v)}, ${Math.round(29 + v)})`;
      }
      cAlb.fillRect(gx * slabStep + 2, gy * slabStep + 2, slabStep - 4, slabStep - 4);

      const rg = Math.round(78 + seededRand(seed + 4) * 38);
      cRgh.fillStyle = `rgb(${rg},${rg},${rg})`;
      cRgh.fillRect(gx * slabStep + 2, gy * slabStep + 2, slabStep - 4, slabStep - 4);
    }
  }

  // Subtle natural calcite veining
  for (let i = 0; i < 45; i++) {
    cAlb.strokeStyle =
      i % 3 === 0 ? 'rgba(182, 168, 138, 0.045)' : 'rgba(148, 172, 158, 0.045)';
    cAlb.lineWidth = 1 + (i % 2);
    cAlb.beginPath();
    const y0 = seededRand(i * 11.3) * tileSize;
    cAlb.moveTo(0, y0);
    cAlb.bezierCurveTo(
      tileSize * 0.3,
      (y0 + 52) % tileSize,
      tileSize * 0.68,
      (y0 - 40 + tileSize) % tileSize,
      tileSize,
      (y0 + 18) % tileSize
    );
    cAlb.stroke();
  }

  // Thin architectural travertine inlay frame + recessed grout joints
  cAlb.strokeStyle = 'rgba(168, 152, 122, 0.24)';
  cAlb.lineWidth = 3;
  cAlb.strokeRect(3, 3, tileSize - 6, tileSize - 6);

  cAlb.strokeStyle = 'rgba(8, 14, 11, 0.72)';
  cAlb.lineWidth = 2.5;
  cBmp.strokeStyle = '#3e3e3e';
  cBmp.lineWidth = 3;
  cRgh.strokeStyle = '#d4d4d4';
  cRgh.lineWidth = 3;

  for (let g = 0; g <= tileSize; g += slabStep) {
    cAlb.beginPath();
    cAlb.moveTo(g, 0);
    cAlb.lineTo(g, tileSize);
    cAlb.stroke();
    cAlb.beginPath();
    cAlb.moveTo(0, g);
    cAlb.lineTo(tileSize, g);
    cAlb.stroke();

    cBmp.beginPath();
    cBmp.moveTo(g, 0);
    cBmp.lineTo(g, tileSize);
    cBmp.stroke();
    cBmp.beginPath();
    cBmp.moveTo(0, g);
    cBmp.lineTo(tileSize, g);
    cBmp.stroke();

    cRgh.beginPath();
    cRgh.moveTo(g, 0);
    cRgh.lineTo(g, tileSize);
    cRgh.stroke();
    cRgh.beginPath();
    cRgh.moveTo(0, g);
    cRgh.lineTo(tileSize, g);
    cRgh.stroke();
  }

  const courtyardAlbedo = new THREE.CanvasTexture(albCanvas);
  courtyardAlbedo.colorSpace = THREE.SRGBColorSpace;
  courtyardAlbedo.wrapS = courtyardAlbedo.wrapT = THREE.RepeatWrapping;
  courtyardAlbedo.repeat.set(22, 22);
  courtyardAlbedo.anisotropy = aniso;

  const courtyardRoughness = new THREE.CanvasTexture(rghCanvas);
  courtyardRoughness.colorSpace = THREE.NoColorSpace;
  courtyardRoughness.wrapS = courtyardRoughness.wrapT = THREE.RepeatWrapping;
  courtyardRoughness.repeat.set(22, 22);
  courtyardRoughness.anisotropy = aniso;

  const courtyardBump = new THREE.CanvasTexture(bmpCanvas);
  courtyardBump.colorSpace = THREE.NoColorSpace;
  courtyardBump.wrapS = courtyardBump.wrapT = THREE.RepeatWrapping;
  courtyardBump.repeat.set(22, 22);
  courtyardBump.anisotropy = aniso;

  // ---------------------------------------------------------------------------
  // 4. Mashrabiya Architectural Window Glazing (Albedo + Emissive)
  // ---------------------------------------------------------------------------
  const winSize = 256;
  const winAlbCanvas = document.createElement('canvas');
  const winEmsCanvas = document.createElement('canvas');
  winAlbCanvas.width = winEmsCanvas.width = winSize;
  winAlbCanvas.height = winEmsCanvas.height = winSize;

  const wAlb = winAlbCanvas.getContext('2d')!;
  const wEms = winEmsCanvas.getContext('2d')!;

  const glassGrad = wEms.createRadialGradient(
    winSize / 2,
    winSize * 0.56,
    12,
    winSize / 2,
    winSize * 0.56,
    winSize * 0.65
  );
  glassGrad.addColorStop(0, '#ffe3a8');
  glassGrad.addColorStop(0.55, '#d49038');
  glassGrad.addColorStop(1, '#4c2c10');

  wAlb.fillStyle = '#25211c';
  wAlb.fillRect(0, 0, winSize, winSize);
  wEms.fillStyle = glassGrad;
  wEms.fillRect(0, 0, winSize, winSize);

  // Dark bronze geometric lattice mullions blocking part of the light
  const drawLattice = (ctx: CanvasRenderingContext2D, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    const step = 32;
    for (let x = 0; x <= winSize; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, winSize);
      ctx.stroke();
    }
    for (let y = 0; y <= winSize; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(winSize, y);
      ctx.stroke();
    }
    ctx.lineWidth = 2.5;
    for (let x = -winSize; x <= winSize * 2; x += step * 2) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + winSize, winSize);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, winSize);
      ctx.lineTo(x + winSize, 0);
      ctx.stroke();
    }
  };
  drawLattice(wEms, '#140c06');
  drawLattice(wAlb, '#3a3228');

  const windowAlbedo = new THREE.CanvasTexture(winAlbCanvas);
  windowAlbedo.colorSpace = THREE.SRGBColorSpace;
  windowAlbedo.anisotropy = aniso;

  const windowEmissive = new THREE.CanvasTexture(winEmsCanvas);
  windowEmissive.colorSpace = THREE.SRGBColorSpace;
  windowEmissive.anisotropy = aniso;

  // ---------------------------------------------------------------------------
  // 5. Soft Radial Contact Shadow Texture
  // ---------------------------------------------------------------------------
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shCtx = shadowCanvas.getContext('2d')!;
  const grad = shCtx.createRadialGradient(128, 128, 18, 128, 128, 124);
  grad.addColorStop(0, 'rgba(2, 6, 4, 0.72)');
  grad.addColorStop(0.55, 'rgba(3, 9, 6, 0.32)');
  grad.addColorStop(1, 'rgba(3, 9, 6, 0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 256, 256);

  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  return {
    courtyardAlbedo,
    courtyardRoughness,
    courtyardBump,
    limestoneAlbedo,
    limestoneRoughness,
    limestoneBump,
    domeAlbedo,
    domeRoughness,
    domeBump,
    windowAlbedo,
    windowEmissive,
    contactShadow,
    dispose: () => {
      courtyardAlbedo.dispose();
      courtyardRoughness.dispose();
      courtyardBump.dispose();
      limestoneAlbedo.dispose();
      limestoneRoughness.dispose();
      limestoneBump.dispose();
      domeAlbedo.dispose();
      domeRoughness.dispose();
      domeBump.dispose();
      windowAlbedo.dispose();
      windowEmissive.dispose();
      contactShadow.dispose();
    },
  };
}
