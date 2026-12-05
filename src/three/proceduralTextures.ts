import * as THREE from 'three';

export interface ProceduralTextureSet {
  courtyardAlbedo: THREE.CanvasTexture;
  courtyardRoughness: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextureSet(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, Math.min(maxAnisotropy, 8));

  // 1. Courtyard Islamic Geometric Marble Tile (Albedo + Roughness)
  const tileSize = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = tileSize;
  albedoCanvas.height = tileSize;
  const ctx = albedoCanvas.getContext('2d')!;

  // Base deep midnight-slate polished marble
  ctx.fillStyle = '#0c1b3a';
  ctx.fillRect(0, 0, tileSize, tileSize);

  // Subtle marble veining
  for (let i = 0; i < 40; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(130, 170, 230, 0.06)' : 'rgba(218, 178, 90, 0.04)';
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    const y0 = (i * 37) % tileSize;
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(
      tileSize * 0.33,
      (y0 + 48) % tileSize,
      tileSize * 0.66,
      (y0 - 38 + tileSize) % tileSize,
      tileSize,
      (y0 + 20) % tileSize
    );
    ctx.stroke();
  }

  // Tile grout grid
  ctx.strokeStyle = 'rgba(212, 170, 82, 0.28)';
  ctx.lineWidth = 3;
  const step = tileSize / 2;
  for (let gx = 0; gx <= tileSize; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, tileSize);
    ctx.stroke();
  }
  for (let gy = 0; gy <= tileSize; gy += step) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(tileSize, gy);
    ctx.stroke();
  }

  // Geometric 8-point Islamic star inlay at each tile center
  const drawOctagram = (cx: number, cy: number, radius: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(232, 188, 92, 0.42)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-radius, -radius, radius * 2, radius * 2);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-radius, -radius, radius * 2, radius * 2);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(22, 64, 118, 0.55)';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  drawOctagram(step * 0.5, step * 0.5, 44);
  drawOctagram(step * 1.5, step * 0.5, 44);
  drawOctagram(step * 0.5, step * 1.5, 44);
  drawOctagram(step * 1.5, step * 1.5, 44);

  const courtyardAlbedo = new THREE.CanvasTexture(albedoCanvas);
  courtyardAlbedo.colorSpace = THREE.SRGBColorSpace;
  courtyardAlbedo.wrapS = THREE.RepeatWrapping;
  courtyardAlbedo.wrapT = THREE.RepeatWrapping;
  courtyardAlbedo.repeat.set(10, 10);
  courtyardAlbedo.anisotropy = aniso;

  // Roughness map (polished marble tiles = dark/glossy, grout = brighter/matte)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = tileSize;
  roughCanvas.height = tileSize;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#484848'; // low roughness (~0.28)
  rCtx.fillRect(0, 0, tileSize, tileSize);
  rCtx.strokeStyle = '#c8c8c8'; // matte grout lines
  rCtx.lineWidth = 5;
  for (let gx = 0; gx <= tileSize; gx += step) {
    rCtx.beginPath();
    rCtx.moveTo(gx, 0);
    rCtx.lineTo(gx, tileSize);
    rCtx.stroke();
  }
  for (let gy = 0; gy <= tileSize; gy += step) {
    rCtx.beginPath();
    rCtx.moveTo(0, gy);
    rCtx.lineTo(tileSize, gy);
    rCtx.stroke();
  }

  const courtyardRoughness = new THREE.CanvasTexture(roughCanvas);
  courtyardRoughness.colorSpace = THREE.NoColorSpace;
  courtyardRoughness.wrapS = THREE.RepeatWrapping;
  courtyardRoughness.wrapT = THREE.RepeatWrapping;
  courtyardRoughness.repeat.set(10, 10);
  courtyardRoughness.anisotropy = aniso;

  // 2. Subtle Travertine Stone Bump Map
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 256;
  stoneCanvas.height = 256;
  const sCtx = stoneCanvas.getContext('2d')!;
  sCtx.fillStyle = '#808080';
  sCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    sCtx.fillStyle = y % 64 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    sCtx.fillRect(0, y, 256, 30);
    sCtx.fillStyle = 'rgba(30,30,30,0.22)';
    sCtx.fillRect(0, y + 30, 256, 2);
  }
  const stoneBump = new THREE.CanvasTexture(stoneCanvas);
  stoneBump.colorSpace = THREE.NoColorSpace;
  stoneBump.wrapS = THREE.RepeatWrapping;
  stoneBump.wrapT = THREE.RepeatWrapping;
  stoneBump.repeat.set(3, 2);
  stoneBump.anisotropy = aniso;

  // 3. Soft Radial Contact Shadow Texture
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shCtx = shadowCanvas.getContext('2d')!;
  const grad = shCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 2, 10, 0.78)');
  grad.addColorStop(0.55, 'rgba(0, 4, 16, 0.36)');
  grad.addColorStop(1, 'rgba(0, 4, 16, 0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 256, 256);

  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  return {
    courtyardAlbedo,
    courtyardRoughness,
    stoneBump,
    contactShadow,
    dispose: () => {
      courtyardAlbedo.dispose();
      courtyardRoughness.dispose();
      stoneBump.dispose();
      contactShadow.dispose();
    },
  };
}
