import * as THREE from 'three';
import { ProceduralTextureSet } from './proceduralTextures';

export interface MosqueMaterialLibrary {
  goldTrim: THREE.MeshPhysicalMaterial;
  emeraldDome: THREE.MeshPhysicalMaterial;
  warmStone: THREE.MeshStandardMaterial;
  polishedMarble: THREE.MeshStandardMaterial;
  deepNavyAccent: THREE.MeshStandardMaterial;
  lanternCore: THREE.MeshStandardMaterial;
  courtyardFloor: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMosqueMaterials(textures: ProceduralTextureSet): MosqueMaterialLibrary {
  const goldTrim = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f2c557'),
    metalness: 0.94,
    roughness: 0.16,
    anisotropy: 0.78,
    clearcoat: 0.35,
    clearcoatRoughness: 0.15,
  });

  const emeraldDome = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0c633b'),
    metalness: 0.22,
    roughness: 0.24,
    clearcoat: 0.75,
    clearcoatRoughness: 0.14,
  });

  const warmStone = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d8d2c3'),
    metalness: 0.0,
    roughness: 0.78,
    bumpMap: textures.stoneBump,
    bumpScale: 0.04,
  });

  const polishedMarble = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#eef2f9'),
    metalness: 0.05,
    roughness: 0.26,
  });

  const deepNavyAccent = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0a1f4b'),
    metalness: 0.18,
    roughness: 0.34,
  });

  const lanternCore = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffe599'),
    emissive: new THREE.Color('#ffbe3b'),
    emissiveIntensity: 2.1,
    roughness: 0.25,
    metalness: 0.0,
  });

  const courtyardFloor = new THREE.MeshStandardMaterial({
    map: textures.courtyardAlbedo,
    roughnessMap: textures.courtyardRoughness,
    metalness: 0.12,
    roughness: 0.65,
  });

  return {
    goldTrim,
    emeraldDome,
    warmStone,
    polishedMarble,
    deepNavyAccent,
    lanternCore,
    courtyardFloor,
    dispose: () => {
      goldTrim.dispose();
      emeraldDome.dispose();
      warmStone.dispose();
      polishedMarble.dispose();
      deepNavyAccent.dispose();
      lanternCore.dispose();
      courtyardFloor.dispose();
    },
  };
}

function createPointedArchFrameGeometry(
  outerWidth: number,
  outerHeight: number,
  innerWidth: number,
  innerHeight: number,
  depth: number
): THREE.ExtrudeGeometry {
  const hw = outerWidth / 2;
  const ihw = innerWidth / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, outerHeight * 0.68);
  shape.quadraticCurveTo(hw * 0.92, outerHeight * 0.9, 0, outerHeight);
  shape.quadraticCurveTo(-hw * 0.92, outerHeight * 0.9, -hw, outerHeight * 0.68);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-ihw, 0.02);
  hole.lineTo(-ihw, innerHeight * 0.62);
  hole.quadraticCurveTo(-ihw * 0.85, innerHeight * 0.86, 0, innerHeight);
  hole.quadraticCurveTo(ihw * 0.85, innerHeight * 0.86, ihw, innerHeight * 0.62);
  hole.lineTo(ihw, 0.02);
  hole.closePath();

  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geo.center();
  return geo;
}

function createDomeLatheGeometry(radius: number, height: number): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Onion / Ogee Islamic dome silhouette
    const y = t * height;
    const r =
      t < 0.15
        ? radius * (0.94 + Math.sin((t / 0.15) * (Math.PI / 2)) * 0.1)
        : t < 0.82
        ? radius * 1.04 * Math.cos(((t - 0.15) / 0.67) * (Math.PI / 2) * 0.88)
        : radius * 0.2 * (1 - (t - 0.82) / 0.18);
    pts.push(new THREE.Vector2(Math.max(0, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, 36);
  geo.computeVertexNormals();
  return geo;
}

function createCrescentGeometry(radius: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, radius, 0.55, Math.PI * 2 - 0.55, false);
  shape.absarc(radius * 0.28, 0, radius * 0.78, Math.PI * 2 - 0.75, 0.75, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.center();
  return geo;
}

function createMinaretGroup(
  materials: MosqueMaterialLibrary,
  geometriesToDispose: THREE.BufferGeometry[]
): THREE.Group {
  const minaret = new THREE.Group();

  // 1. Square stone pedestal (bottom at y = 0)
  const baseGeo = new THREE.BoxGeometry(1.15, 1.4, 1.15);
  geometriesToDispose.push(baseGeo);
  const baseMesh = new THREE.Mesh(baseGeo, materials.warmStone);
  baseMesh.position.y = 0.7;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  minaret.add(baseMesh);

  // 2. Octagonal main shaft
  const shaftGeo = new THREE.CylinderGeometry(0.42, 0.5, 4.8, 8);
  geometriesToDispose.push(shaftGeo);
  const shaftMesh = new THREE.Mesh(shaftGeo, materials.polishedMarble);
  shaftMesh.position.y = 3.8;
  shaftMesh.castShadow = true;
  shaftMesh.receiveShadow = true;
  minaret.add(shaftMesh);

  // 3. Muqarnas balcony ring
  const balconyGeo = new THREE.CylinderGeometry(0.68, 0.45, 0.45, 12);
  geometriesToDispose.push(balconyGeo);
  const balconyMesh = new THREE.Mesh(balconyGeo, materials.goldTrim);
  balconyMesh.position.y = 6.35;
  balconyMesh.castShadow = true;
  minaret.add(balconyMesh);

  // 4. Upper lantern gallery
  const galleryGeo = new THREE.CylinderGeometry(0.32, 0.34, 1.15, 8);
  geometriesToDispose.push(galleryGeo);
  const galleryMesh = new THREE.Mesh(galleryGeo, materials.deepNavyAccent);
  galleryMesh.position.y = 7.12;
  minaret.add(galleryMesh);

  // 5. Mini dome & spire cap
  const capGeo = createDomeLatheGeometry(0.36, 0.85);
  geometriesToDispose.push(capGeo);
  const capMesh = new THREE.Mesh(capGeo, materials.emeraldDome);
  capMesh.position.y = 7.68;
  capMesh.castShadow = true;
  minaret.add(capMesh);

  // 6. Gold spire pole
  const spireGeo = new THREE.CylinderGeometry(0.025, 0.045, 0.65, 8);
  geometriesToDispose.push(spireGeo);
  const spireMesh = new THREE.Mesh(spireGeo, materials.goldTrim);
  spireMesh.position.y = 8.8;
  minaret.add(spireMesh);

  return minaret;
}

export function createFanoosLanternGroup(
  materials: MosqueMaterialLibrary,
  geometriesToDispose: THREE.BufferGeometry[]
): THREE.Group {
  const lantern = new THREE.Group();

  // 1. Suspension chain rod
  const chainGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8);
  geometriesToDispose.push(chainGeo);
  const chain = new THREE.Mesh(chainGeo, materials.goldTrim);
  chain.position.y = -0.55;
  lantern.add(chain);

  // 2. Dome crown cap
  const capGeo = new THREE.ConeGeometry(0.28, 0.34, 6);
  geometriesToDispose.push(capGeo);
  const cap = new THREE.Mesh(capGeo, materials.goldTrim);
  cap.position.y = -1.25;
  lantern.add(cap);

  // 3. Glowing amber glass core
  const coreGeo = new THREE.CylinderGeometry(0.2, 0.16, 0.56, 6);
  geometriesToDispose.push(coreGeo);
  const core = new THREE.Mesh(coreGeo, materials.lanternCore);
  core.position.y = -1.68;
  lantern.add(core);

  // 4. Outer brass cage ring
  const cageGeo = new THREE.TorusGeometry(0.23, 0.025, 8, 6);
  geometriesToDispose.push(cageGeo);
  const cageTop = new THREE.Mesh(cageGeo, materials.goldTrim);
  cageTop.rotation.x = Math.PI / 2;
  cageTop.position.y = -1.42;
  lantern.add(cageTop);

  // 5. Tapered bottom finial cone
  const baseGeo = new THREE.ConeGeometry(0.2, 0.32, 6);
  geometriesToDispose.push(baseGeo);
  const base = new THREE.Mesh(baseGeo, materials.goldTrim);
  base.rotation.x = Math.PI;
  base.position.y = -2.1;
  lantern.add(base);

  return lantern;
}

export interface MosqueHeroRig {
  root: THREE.Group;
  lanterns: THREE.Group[];
  dispose: () => void;
}

export function createMosqueSanctuaryRig(
  materials: MosqueMaterialLibrary,
  textures: ProceduralTextureSet
): MosqueHeroRig {
  const root = new THREE.Group();
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const lanterns: THREE.Group[] = [];

  // 1. Stepped Marble Plinth (bottom at y = 0)
  const plinth1Geo = new THREE.CylinderGeometry(7.2, 7.6, 0.45, 8);
  const plinth2Geo = new THREE.CylinderGeometry(6.3, 6.6, 0.4, 8);
  geometriesToDispose.push(plinth1Geo, plinth2Geo);

  const plinth1 = new THREE.Mesh(plinth1Geo, materials.polishedMarble);
  plinth1.position.y = 0.225;
  plinth1.rotation.y = Math.PI / 8;
  plinth1.receiveShadow = true;
  plinth1.castShadow = true;
  root.add(plinth1);

  const plinth2 = new THREE.Mesh(plinth2Geo, materials.warmStone);
  plinth2.position.y = 0.65;
  plinth2.rotation.y = Math.PI / 8;
  plinth2.receiveShadow = true;
  plinth2.castShadow = true;
  root.add(plinth2);

  // 2. Main Prayer Hall Octagonal Body
  const hallGeo = new THREE.CylinderGeometry(4.75, 4.9, 3.6, 8);
  geometriesToDispose.push(hallGeo);
  const hall = new THREE.Mesh(hallGeo, materials.warmStone);
  hall.position.y = 2.65;
  hall.rotation.y = Math.PI / 8;
  hall.castShadow = true;
  hall.receiveShadow = true;
  root.add(hall);

  // Gold Cornice Belt around Prayer Hall
  const corniceGeo = new THREE.CylinderGeometry(4.95, 4.95, 0.26, 8);
  geometriesToDispose.push(corniceGeo);
  const cornice = new THREE.Mesh(corniceGeo, materials.goldTrim);
  cornice.position.y = 4.48;
  cornice.rotation.y = Math.PI / 8;
  root.add(cornice);

  // 3. Ornate Front Pointed Mihrab Arch Portal (Composite Hero Focus)
  const portalArchGeo = createPointedArchFrameGeometry(3.4, 4.1, 2.25, 3.15, 0.55);
  geometriesToDispose.push(portalArchGeo);
  const portalArch = new THREE.Mesh(portalArchGeo, materials.goldTrim);
  portalArch.position.set(0, 2.85, 4.58);
  portalArch.castShadow = true;
  root.add(portalArch);

  const portalBackGeo = new THREE.BoxGeometry(2.4, 3.1, 0.25);
  geometriesToDispose.push(portalBackGeo);
  const portalBack = new THREE.Mesh(portalBackGeo, materials.deepNavyAccent);
  portalBack.position.set(0, 2.4, 4.35);
  root.add(portalBack);

  // Glowing inner mihrab niche highlight
  const innerNicheGeo = createPointedArchFrameGeometry(1.9, 2.8, 1.4, 2.35, 0.22);
  geometriesToDispose.push(innerNicheGeo);
  const innerNiche = new THREE.Mesh(innerNicheGeo, materials.lanternCore);
  innerNiche.position.set(0, 2.28, 4.46);
  root.add(innerNiche);

  // 4. Cylindrical Clerestory Dome Drum
  const drumGeo = new THREE.CylinderGeometry(3.15, 3.3, 1.25, 24);
  geometriesToDispose.push(drumGeo);
  const drum = new THREE.Mesh(drumGeo, materials.polishedMarble);
  drum.position.y = 5.2;
  drum.castShadow = true;
  drum.receiveShadow = true;
  root.add(drum);

  const drumRingGeo = new THREE.TorusGeometry(3.26, 0.11, 12, 36);
  geometriesToDispose.push(drumRingGeo);
  const drumRing = new THREE.Mesh(drumRingGeo, materials.goldTrim);
  drumRing.rotation.x = Math.PI / 2;
  drumRing.position.y = 5.82;
  root.add(drumRing);

  // 5. Ribbed Main Ogee Dome (LatheGeometry)
  const domeGeo = createDomeLatheGeometry(3.15, 3.45);
  geometriesToDispose.push(domeGeo);
  const dome = new THREE.Mesh(domeGeo, materials.emeraldDome);
  dome.position.y = 5.82;
  dome.castShadow = true;
  root.add(dome);

  // 6. Golden Spire & Crescent Moon Finial
  const spireGeo = new THREE.CylinderGeometry(0.06, 0.14, 1.35, 12);
  const orbGeo = new THREE.SphereGeometry(0.18, 16, 16);
  const crescentGeo = createCrescentGeometry(0.45, 0.08);
  geometriesToDispose.push(spireGeo, orbGeo, crescentGeo);

  const spire = new THREE.Mesh(spireGeo, materials.goldTrim);
  spire.position.y = 9.75;
  root.add(spire);

  const orb = new THREE.Mesh(orbGeo, materials.goldTrim);
  orb.position.y = 9.45;
  root.add(orb);

  const crescent = new THREE.Mesh(crescentGeo, materials.goldTrim);
  crescent.position.y = 10.65;
  crescent.rotation.z = Math.PI * 0.14;
  root.add(crescent);

  // 7. Four Flanking Minaret Towers
  const minaretOffsets: [number, number][] = [
    [-5.1, 4.4],
    [5.1, 4.4],
    [-5.1, -4.4],
    [5.1, -4.4],
  ];
  for (const [mx, mz] of minaretOffsets) {
    const minaret = createMinaretGroup(materials, geometriesToDispose);
    minaret.position.set(mx, 0.45, mz);
    root.add(minaret);
  }

  // 8. Hanging Swaying Lanterns flanking the front Mihrab Portal
  const lanternCoords: [number, number, number][] = [
    [-2.4, 5.2, 4.9],
    [2.4, 5.2, 4.9],
  ];
  for (const [lx, ly, lz] of lanternCoords) {
    const lantern = createFanoosLanternGroup(materials, geometriesToDispose);
    lantern.position.set(lx, ly, lz);
    root.add(lantern);
    lanterns.push(lantern);
  }

  // 9. Soft Radial Contact Shadow Plane beneath Sanctuary
  const shadowGeo = new THREE.PlaneGeometry(20, 20);
  geometriesToDispose.push(shadowGeo);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  root.add(shadowPlane);

  return {
    root,
    lanterns,
    dispose: () => {
      for (const geo of geometriesToDispose) {
        geo.dispose();
      }
      shadowMat.dispose();
    },
  };
}

export function createCourtyardPillarsInstanced(): {
  mesh: THREE.InstancedMesh;
  dispose: () => void;
} {
  const count = 24;
  const geo = new THREE.CylinderGeometry(0.16, 0.22, 1.35, 8);
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d9d2c5'),
    roughness: 0.65,
    metalness: 0.08,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const radius = 11.4;
    const scaleY = 0.92 + ((i * 7) % 5) * 0.04;
    dummy.position.set(Math.cos(angle) * radius, (1.35 * scaleY) / 2, Math.sin(angle) * radius);
    dummy.rotation.y = angle;
    dummy.scale.set(1, scaleY, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    color.setHex(i % 3 === 0 ? 0xe6dcc8 : i % 3 === 1 ? 0xd2c7b4 : 0xccb98a);
    mesh.setColorAt(i, color);
  }

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();

  return {
    mesh,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

export function createStarfieldInstanced(): {
  mesh: THREE.InstancedMesh;
  dispose: () => void;
} {
  const count = 160;
  const geo = new THREE.OctahedronGeometry(0.085, 0);
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffe9a6'),
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    // Deterministic Fibonacci hemisphere distribution
    const phi = Math.acos(1 - ((i + 0.5) / count) * 0.85);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 24 + (i % 7) * 2.2;

    dummy.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      4 + r * Math.cos(phi) * 0.72,
      r * Math.sin(phi) * Math.sin(theta)
    );
    const s = 0.65 + (i % 5) * 0.25;
    dummy.scale.setScalar(s);
    dummy.rotation.set(i * 0.3, i * 0.5, 0);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    color.setHex(i % 4 === 0 ? 0xfff4c8 : i % 4 === 1 ? 0xf6cf68 : 0xb8d4ff);
    mesh.setColorAt(i, color);
  }

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();

  return {
    mesh,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}
