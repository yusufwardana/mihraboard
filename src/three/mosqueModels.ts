import * as THREE from 'three';
import { ProceduralTextureSet } from './proceduralTextures';

export interface MosqueMaterialLibrary {
  antiqueBrass: THREE.MeshPhysicalMaterial;
  patinatedDome: THREE.MeshPhysicalMaterial;
  limestoneWall: THREE.MeshStandardMaterial;
  polishedMarble: THREE.MeshStandardMaterial;
  carvedBronzeDoor: THREE.MeshStandardMaterial;
  windowGlazing: THREE.MeshStandardMaterial;
  lanternCore: THREE.MeshStandardMaterial;
  courtyardFloor: THREE.MeshStandardMaterial;
  cypressFoliage: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMosqueMaterials(textures: ProceduralTextureSet): MosqueMaterialLibrary {
  // Aged champagne-brass (refined architectural metal, not saturated crayon yellow)
  const antiqueBrass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c8a767'),
    metalness: 0.9,
    roughness: 0.28,
    anisotropy: 0.72,
    clearcoat: 0.18,
    clearcoatRoughness: 0.25,
  });

  // Architectural standing-seam patinated copper-slate dome cladding
  const patinatedDome = new THREE.MeshPhysicalMaterial({
    map: textures.domeAlbedo,
    roughnessMap: textures.domeRoughness,
    bumpMap: textures.domeBump,
    bumpScale: 0.035,
    metalness: 0.42,
    roughness: 0.56,
    clearcoat: 0.16,
    clearcoatRoughness: 0.32,
  });

  // Carved warm travertine / limestone ashlar facade
  const limestoneWall = new THREE.MeshStandardMaterial({
    map: textures.limestoneAlbedo,
    roughnessMap: textures.limestoneRoughness,
    bumpMap: textures.limestoneBump,
    bumpScale: 0.045,
    metalness: 0.0,
    roughness: 0.85,
  });

  // Honed cream-white marble columns, steps, and cornice mouldings
  const polishedMarble = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e3ddd2'),
    metalness: 0.03,
    roughness: 0.34,
    bumpMap: textures.limestoneBump,
    bumpScale: 0.012,
  });

  // Dark aged bronze & walnut carved sanctuary portal doors
  const carvedBronzeDoor = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#27221d'),
    metalness: 0.52,
    roughness: 0.44,
    bumpMap: textures.limestoneBump,
    bumpScale: 0.02,
  });

  // Warm interior-lit mashrabiya arched windows
  const windowGlazing = new THREE.MeshStandardMaterial({
    map: textures.windowAlbedo,
    emissive: new THREE.Color('#ffbe6a'),
    emissiveMap: textures.windowEmissive,
    emissiveIntensity: 0.85,
    metalness: 0.18,
    roughness: 0.3,
  });

  const lanternCore = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffdfb0'),
    emissive: new THREE.Color('#ffb54c'),
    emissiveIntensity: 1.5,
    roughness: 0.3,
    metalness: 0.0,
  });

  const courtyardFloor = new THREE.MeshStandardMaterial({
    map: textures.courtyardAlbedo,
    roughnessMap: textures.courtyardRoughness,
    bumpMap: textures.courtyardBump,
    bumpScale: 0.02,
    metalness: 0.08,
    roughness: 0.62,
  });

  const cypressFoliage = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1d2e23'),
    roughness: 0.9,
    metalness: 0.0,
  });

  return {
    antiqueBrass,
    patinatedDome,
    limestoneWall,
    polishedMarble,
    carvedBronzeDoor,
    windowGlazing,
    lanternCore,
    courtyardFloor,
    cypressFoliage,
    dispose: () => {
      antiqueBrass.dispose();
      patinatedDome.dispose();
      limestoneWall.dispose();
      polishedMarble.dispose();
      carvedBronzeDoor.dispose();
      windowGlazing.dispose();
      lanternCore.dispose();
      courtyardFloor.dispose();
      cypressFoliage.dispose();
    },
  };
}

function createPointedArchArchitrave(
  outerWidth: number,
  outerHeight: number,
  innerWidth: number,
  innerHeight: number,
  depth: number,
  bevelSize = 0.04
): THREE.ExtrudeGeometry {
  const hw = outerWidth / 2;
  const ihw = innerWidth / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, outerHeight);
  shape.lineTo(-hw, outerHeight);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-ihw, 0);
  hole.lineTo(-ihw, innerHeight * 0.58);
  hole.quadraticCurveTo(-ihw * 0.9, innerHeight * 0.85, 0, innerHeight);
  hole.quadraticCurveTo(ihw * 0.9, innerHeight * 0.85, ihw, innerHeight * 0.58);
  hole.lineTo(ihw, 0);
  hole.closePath();

  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 28,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function createPointedArchRecessFill(
  width: number,
  height: number,
  depth: number
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, height * 0.58);
  shape.quadraticCurveTo(-hw * 0.9, height * 0.85, 0, height);
  shape.quadraticCurveTo(hw * 0.9, height * 0.85, hw, height * 0.58);
  shape.lineTo(hw, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 24,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function createClassicalDomeLathe(radius: number, height: number): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = t * height;
    // Refined Ottoman / Classical Islamic semi-elliptical profile with subtle ogee apex
    let r: number;
    if (t < 0.06) {
      r = radius * (0.98 + (t / 0.06) * 0.02);
    } else if (t < 0.88) {
      const k = (t - 0.06) / 0.82;
      r = radius * Math.cos(k * (Math.PI / 2) * 0.92);
    } else {
      const k = (t - 0.88) / 0.12;
      r = radius * 0.125 * (1 - k);
    }
    pts.push(new THREE.Vector2(Math.max(0, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, 64);
  geo.computeVertexNormals();
  return geo;
}

function createSlenderCrescentGeometry(radius: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, radius, 0.42, Math.PI * 2 - 0.42, false);
  shape.absarc(radius * 0.2, 0, radius * 0.83, Math.PI * 2 - 0.52, 0.52, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 28,
  });
  geo.center();
  return geo;
}

function createMinaretGroup(
  materials: MosqueMaterialLibrary,
  geometriesToDispose: THREE.BufferGeometry[]
): THREE.Group {
  const minaret = new THREE.Group();

  // 1. Chamfered Square Limestone Plinth (y: 0 -> 2.1)
  const baseGeo = new THREE.BoxGeometry(1.18, 1.9, 1.18);
  const plinthCapGeo = new THREE.CylinderGeometry(0.68, 0.82, 0.42, 8);
  geometriesToDispose.push(baseGeo, plinthCapGeo);

  const baseMesh = new THREE.Mesh(baseGeo, materials.limestoneWall);
  baseMesh.position.y = 0.95;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  minaret.add(baseMesh);

  const plinthCap = new THREE.Mesh(plinthCapGeo, materials.polishedMarble);
  plinthCap.position.y = 2.11;
  plinthCap.rotation.y = Math.PI / 8;
  plinthCap.castShadow = true;
  minaret.add(plinthCap);

  // 2. Slender Tapered 16-Sided Limestone Shaft (y: 2.32 -> 8.2)
  const shaftGeo = new THREE.CylinderGeometry(0.36, 0.46, 5.9, 16);
  geometriesToDispose.push(shaftGeo);
  const shaftMesh = new THREE.Mesh(shaftGeo, materials.limestoneWall);
  shaftMesh.position.y = 5.25;
  shaftMesh.castShadow = true;
  shaftMesh.receiveShadow = true;
  minaret.add(shaftMesh);

  // Subtle carved stone collar rings along shaft
  for (const bandY of [4.2, 6.4]) {
    const bandGeo = new THREE.TorusGeometry(bandY > 5 ? 0.405 : 0.44, 0.032, 8, 24);
    geometriesToDispose.push(bandGeo);
    const bandMesh = new THREE.Mesh(bandGeo, materials.polishedMarble);
    bandMesh.rotation.x = Math.PI / 2;
    bandMesh.position.y = bandY;
    minaret.add(bandMesh);
  }

  // 3. Muqarnas Corbel Balcony + Stone Balustrade Rail (y: 8.2 -> 8.8)
  const corbelGeo = new THREE.CylinderGeometry(0.68, 0.37, 0.44, 16);
  const railGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.28, 16, 1, true);
  const railRimGeo = new THREE.TorusGeometry(0.68, 0.03, 8, 24);
  geometriesToDispose.push(corbelGeo, railGeo, railRimGeo);

  const corbel = new THREE.Mesh(corbelGeo, materials.polishedMarble);
  corbel.position.y = 8.42;
  corbel.castShadow = true;
  minaret.add(corbel);

  const rail = new THREE.Mesh(railGeo, materials.limestoneWall);
  rail.position.y = 8.78;
  minaret.add(rail);

  const railRim = new THREE.Mesh(railRimGeo, materials.antiqueBrass);
  railRim.rotation.x = Math.PI / 2;
  railRim.position.y = 8.92;
  minaret.add(railRim);

  // 4. Upper Lantern Gallery Pavilion with Warm Recessed Glazing (y: 8.64 -> 10.1)
  const galleryCoreGeo = new THREE.CylinderGeometry(0.28, 0.3, 1.38, 12);
  geometriesToDispose.push(galleryCoreGeo);
  const galleryCore = new THREE.Mesh(galleryCoreGeo, materials.windowGlazing);
  galleryCore.position.y = 9.33;
  minaret.add(galleryCore);

  // 6 slender marble colonnettes framing the upper gallery
  const colGeo = new THREE.CylinderGeometry(0.035, 0.04, 1.44, 8);
  geometriesToDispose.push(colGeo);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(colGeo, materials.polishedMarble);
    col.position.set(Math.cos(a) * 0.34, 9.34, Math.sin(a) * 0.34);
    minaret.add(col);
  }

  // 5. Patinated Copper Conical Spire Roof + Brass Finial (y: 10.02 -> 12.6)
  const eaveGeo = new THREE.CylinderGeometry(0.45, 0.38, 0.14, 16);
  const coneGeo = new THREE.ConeGeometry(0.39, 1.85, 24);
  const finialStemGeo = new THREE.CylinderGeometry(0.018, 0.028, 0.72, 10);
  const finialOrbGeo = new THREE.SphereGeometry(0.065, 12, 12);
  geometriesToDispose.push(eaveGeo, coneGeo, finialStemGeo, finialOrbGeo);

  const eave = new THREE.Mesh(eaveGeo, materials.polishedMarble);
  eave.position.y = 10.09;
  minaret.add(eave);

  const cone = new THREE.Mesh(coneGeo, materials.patinatedDome);
  cone.position.y = 11.08;
  cone.castShadow = true;
  minaret.add(cone);

  const finialStem = new THREE.Mesh(finialStemGeo, materials.antiqueBrass);
  finialStem.position.y = 12.32;
  minaret.add(finialStem);

  const finialOrb = new THREE.Mesh(finialOrbGeo, materials.antiqueBrass);
  finialOrb.position.y = 12.14;
  minaret.add(finialOrb);

  return minaret;
}

export function createFanoosLanternGroup(
  materials: MosqueMaterialLibrary,
  geometriesToDispose: THREE.BufferGeometry[]
): THREE.Group {
  const lantern = new THREE.Group();

  const chainGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.05, 8);
  const crownGeo = new THREE.ConeGeometry(0.18, 0.22, 12);
  const coreGeo = new THREE.CylinderGeometry(0.12, 0.095, 0.42, 12);
  const cageRingGeo = new THREE.TorusGeometry(0.15, 0.014, 8, 16);
  const baseGeo = new THREE.ConeGeometry(0.13, 0.2, 12);
  geometriesToDispose.push(chainGeo, crownGeo, coreGeo, cageRingGeo, baseGeo);

  const chain = new THREE.Mesh(chainGeo, materials.carvedBronzeDoor);
  chain.position.y = -0.52;
  lantern.add(chain);

  const crown = new THREE.Mesh(crownGeo, materials.antiqueBrass);
  crown.position.y = -1.14;
  lantern.add(crown);

  const core = new THREE.Mesh(coreGeo, materials.lanternCore);
  core.position.y = -1.45;
  lantern.add(core);

  const cageTop = new THREE.Mesh(cageRingGeo, materials.antiqueBrass);
  cageTop.rotation.x = Math.PI / 2;
  cageTop.position.y = -1.26;
  lantern.add(cageTop);

  const base = new THREE.Mesh(baseGeo, materials.antiqueBrass);
  base.rotation.x = Math.PI;
  base.position.y = -1.75;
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

  // ---------------------------------------------------------------------------
  // 1. Stepped Travertine & Honed Marble Grand Terrace Podium (y: 0 -> 0.66)
  // ---------------------------------------------------------------------------
  const step1Geo = new THREE.BoxGeometry(17.6, 0.22, 14.2);
  const step2Geo = new THREE.BoxGeometry(15.8, 0.22, 12.6);
  const step3Geo = new THREE.BoxGeometry(14.2, 0.24, 11.4);
  geometriesToDispose.push(step1Geo, step2Geo, step3Geo);

  const step1 = new THREE.Mesh(step1Geo, materials.polishedMarble);
  step1.position.y = 0.11;
  step1.receiveShadow = true;
  root.add(step1);

  const step2 = new THREE.Mesh(step2Geo, materials.limestoneWall);
  step2.position.y = 0.33;
  step2.receiveShadow = true;
  root.add(step2);

  const step3 = new THREE.Mesh(step3Geo, materials.polishedMarble);
  step3.position.y = 0.56;
  step3.receiveShadow = true;
  step3.castShadow = true;
  root.add(step3);

  // ---------------------------------------------------------------------------
  // 2. Monumental Limestone Prayer Hall Massing (y: 0.68 -> 5.45)
  // ---------------------------------------------------------------------------
  const hallGeo = new THREE.BoxGeometry(10.8, 4.65, 9.2);
  const hallUpperGeo = new THREE.BoxGeometry(11.15, 0.32, 9.55);
  const parapetGeo = new THREE.BoxGeometry(10.95, 0.42, 9.35);
  geometriesToDispose.push(hallGeo, hallUpperGeo, parapetGeo);

  const hall = new THREE.Mesh(hallGeo, materials.limestoneWall);
  hall.position.y = 3.0;
  hall.castShadow = true;
  hall.receiveShadow = true;
  root.add(hall);

  const hallCornice = new THREE.Mesh(hallUpperGeo, materials.polishedMarble);
  hallCornice.position.y = 5.42;
  hallCornice.castShadow = true;
  root.add(hallCornice);

  const parapet = new THREE.Mesh(parapetGeo, materials.limestoneWall);
  parapet.position.y = 5.76;
  parapet.castShadow = true;
  root.add(parapet);

  // Architectural Corner & Bay Pilasters for Facade Relief
  const pilasterGeo = new THREE.BoxGeometry(0.46, 4.6, 0.24);
  geometriesToDispose.push(pilasterGeo);
  for (const px of [-5.1, -2.8, 2.8, 5.1]) {
    const frontPilaster = new THREE.Mesh(pilasterGeo, materials.polishedMarble);
    frontPilaster.position.set(px, 2.98, 4.68);
    frontPilaster.castShadow = true;
    root.add(frontPilaster);
  }
  const sidePilasterGeo = new THREE.BoxGeometry(0.24, 4.6, 0.46);
  geometriesToDispose.push(sidePilasterGeo);
  for (const pz of [-3.6, 0, 3.6]) {
    for (const sx of [-5.48, 5.48]) {
      const sp = new THREE.Mesh(sidePilasterGeo, materials.polishedMarble);
      sp.position.set(sx, 2.98, pz);
      sp.castShadow = true;
      root.add(sp);
    }
  }

  // Recessed Arched Mashrabiya Windows on Front Wings & Side Elevations
  const wingWinFrameGeo = createPointedArchArchitrave(1.6, 2.65, 1.08, 2.25, 0.16, 0.025);
  const wingWinGlassGeo = createPointedArchRecessFill(1.06, 2.22, 0.08);
  geometriesToDispose.push(wingWinFrameGeo, wingWinGlassGeo);

  for (const wx of [-3.95, 3.95]) {
    const wFrame = new THREE.Mesh(wingWinFrameGeo, materials.polishedMarble);
    wFrame.position.set(wx, 1.5, 4.64);
    wFrame.castShadow = true;
    root.add(wFrame);

    const wGlass = new THREE.Mesh(wingWinGlassGeo, materials.windowGlazing);
    wGlass.position.set(wx, 1.5, 4.58);
    root.add(wGlass);
  }

  // Side Facade Bay Windows (3 per side)
  for (const sx of [-5.42, 5.42]) {
    for (const wz of [-2.4, 0, 2.4]) {
      const sFrame = new THREE.Mesh(wingWinFrameGeo, materials.polishedMarble);
      sFrame.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      sFrame.position.set(sx, 1.55, wz);
      root.add(sFrame);

      const sGlass = new THREE.Mesh(wingWinGlassGeo, materials.windowGlazing);
      sGlass.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      sGlass.position.set(sx > 0 ? sx - 0.06 : sx + 0.06, 1.55, wz);
      root.add(sGlass);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Grand Pishtaq Entrance Iwan Portal (Sculpted Architectural Centerpiece)
  // ---------------------------------------------------------------------------
  const pishtaqFrameGeo = createPointedArchArchitrave(3.9, 5.2, 2.55, 4.05, 0.72, 0.05);
  const pishtaqCapGeo = new THREE.BoxGeometry(4.15, 0.28, 0.92);
  const doorBackingGeo = createPointedArchRecessFill(2.5, 3.95, 0.14);
  const carvedDoorGeo = new THREE.BoxGeometry(1.75, 2.55, 0.16);
  const transomWindowGeo = createPointedArchRecessFill(1.65, 1.15, 0.1);
  geometriesToDispose.push(
    pishtaqFrameGeo,
    pishtaqCapGeo,
    doorBackingGeo,
    carvedDoorGeo,
    transomWindowGeo
  );

  const pishtaqFrame = new THREE.Mesh(pishtaqFrameGeo, materials.limestoneWall);
  pishtaqFrame.position.set(0, 0.68, 4.95);
  pishtaqFrame.castShadow = true;
  pishtaqFrame.receiveShadow = true;
  root.add(pishtaqFrame);

  const pishtaqCap = new THREE.Mesh(pishtaqCapGeo, materials.polishedMarble);
  pishtaqCap.position.set(0, 5.96, 4.95);
  pishtaqCap.castShadow = true;
  root.add(pishtaqCap);

  // Deep shaded recess behind pishtaq arch + carved bronze sanctuary doors
  const doorBacking = new THREE.Mesh(doorBackingGeo, materials.polishedMarble);
  doorBacking.position.set(0, 0.68, 4.62);
  root.add(doorBacking);

  const carvedDoor = new THREE.Mesh(carvedDoorGeo, materials.carvedBronzeDoor);
  carvedDoor.position.set(0, 1.96, 4.68);
  root.add(carvedDoor);

  // Brass door frame trim
  const doorTrimGeo = new THREE.BoxGeometry(1.88, 2.66, 0.08);
  geometriesToDispose.push(doorTrimGeo);
  const doorTrim = new THREE.Mesh(doorTrimGeo, materials.antiqueBrass);
  doorTrim.position.set(0, 1.98, 4.64);
  root.add(doorTrim);

  // Illuminated mashrabiya arch transom above portal doors
  const transomWindow = new THREE.Mesh(transomWindowGeo, materials.windowGlazing);
  transomWindow.position.set(0, 3.35, 4.68);
  root.add(transomWindow);

  // Flanking marble portal colonnettes
  const portalColGeo = new THREE.CylinderGeometry(0.11, 0.13, 3.3, 16);
  geometriesToDispose.push(portalColGeo);
  for (const cx of [-1.42, 1.42]) {
    const pCol = new THREE.Mesh(portalColGeo, materials.polishedMarble);
    pCol.position.set(cx, 2.33, 5.26);
    pCol.castShadow = true;
    root.add(pCol);
  }

  // ---------------------------------------------------------------------------
  // 4. Transition Parapet & 4 Corner Companion Domelets (Kubba)
  // ---------------------------------------------------------------------------
  const drumBaseGeo = new THREE.BoxGeometry(7.2, 0.68, 7.2);
  geometriesToDispose.push(drumBaseGeo);
  const drumBase = new THREE.Mesh(drumBaseGeo, materials.limestoneWall);
  drumBase.position.y = 5.98;
  drumBase.castShadow = true;
  root.add(drumBase);

  const smallDrumGeo = new THREE.CylinderGeometry(0.75, 0.8, 0.55, 20);
  const smallDomeGeo = createClassicalDomeLathe(0.76, 0.88);
  geometriesToDispose.push(smallDrumGeo, smallDomeGeo);

  for (const [kx, kz] of [
    [-3.75, 3.2],
    [3.75, 3.2],
    [-3.75, -3.2],
    [3.75, -3.2],
  ] as const) {
    const sDrum = new THREE.Mesh(smallDrumGeo, materials.polishedMarble);
    sDrum.position.set(kx, 6.22, kz);
    sDrum.castShadow = true;
    root.add(sDrum);

    const sDome = new THREE.Mesh(smallDomeGeo, materials.patinatedDome);
    sDome.position.set(kx, 6.49, kz);
    sDome.castShadow = true;
    root.add(sDome);
  }

  // ---------------------------------------------------------------------------
  // 5. Clerestory Dome Drum with 16 Arched Windows
  // ---------------------------------------------------------------------------
  const drumGeo = new THREE.CylinderGeometry(3.25, 3.42, 1.55, 48);
  const drumCorniceGeo = new THREE.TorusGeometry(3.32, 0.09, 12, 48);
  geometriesToDispose.push(drumGeo, drumCorniceGeo);

  const drum = new THREE.Mesh(drumGeo, materials.limestoneWall);
  drum.position.y = 7.05;
  drum.castShadow = true;
  drum.receiveShadow = true;
  root.add(drum);

  const drumCornice = new THREE.Mesh(drumCorniceGeo, materials.polishedMarble);
  drumCornice.rotation.x = Math.PI / 2;
  drumCornice.position.y = 7.82;
  root.add(drumCornice);

  // 16 Clerestory Arched Windows around the dome drum
  const drumWinGeo = createPointedArchRecessFill(0.54, 0.92, 0.08);
  geometriesToDispose.push(drumWinGeo);
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const dw = new THREE.Mesh(drumWinGeo, materials.windowGlazing);
    dw.position.set(Math.sin(angle) * 3.31, 6.55, Math.cos(angle) * 3.31);
    dw.rotation.y = angle;
    root.add(dw);
  }

  // ---------------------------------------------------------------------------
  // 6. Grand Ribbed Architectural Dome & Slender Brushed-Brass Alem Finial
  // ---------------------------------------------------------------------------
  const domeGeo = createClassicalDomeLathe(3.26, 3.48);
  geometriesToDispose.push(domeGeo);
  const dome = new THREE.Mesh(domeGeo, materials.patinatedDome);
  dome.position.y = 7.82;
  dome.castShadow = true;
  root.add(dome);

  const spireGeo = new THREE.CylinderGeometry(0.035, 0.085, 1.35, 16);
  const orbBottomGeo = new THREE.SphereGeometry(0.14, 16, 16);
  const orbTopGeo = new THREE.SphereGeometry(0.095, 14, 14);
  const crescentGeo = createSlenderCrescentGeometry(0.32, 0.045);
  geometriesToDispose.push(spireGeo, orbBottomGeo, orbTopGeo, crescentGeo);

  const spire = new THREE.Mesh(spireGeo, materials.antiqueBrass);
  spire.position.y = 11.88;
  root.add(spire);

  const orbBottom = new THREE.Mesh(orbBottomGeo, materials.antiqueBrass);
  orbBottom.position.y = 11.42;
  root.add(orbBottom);

  const orbTop = new THREE.Mesh(orbTopGeo, materials.antiqueBrass);
  orbTop.position.y = 11.98;
  root.add(orbTop);

  const crescent = new THREE.Mesh(crescentGeo, materials.antiqueBrass);
  crescent.position.y = 12.72;
  crescent.rotation.z = Math.PI * 0.1;
  root.add(crescent);

  // ---------------------------------------------------------------------------
  // 7. Four Slender Multi-Tiered Architectural Minarets (Stationary)
  // ---------------------------------------------------------------------------
  const minaretOffsets: [number, number][] = [
    [-6.25, 4.85],
    [6.25, 4.85],
    [-6.25, -4.85],
    [6.25, -4.85],
  ];
  for (const [mx, mz] of minaretOffsets) {
    const minaret = createMinaretGroup(materials, geometriesToDispose);
    minaret.position.set(mx, 0.22, mz);
    root.add(minaret);
  }

  // ---------------------------------------------------------------------------
  // 8. Symmetrical Flanking Riwaq Colonnade Wings
  // ---------------------------------------------------------------------------
  const colShaftGeo = new THREE.CylinderGeometry(0.16, 0.19, 2.7, 16);
  const colCapGeo = new THREE.BoxGeometry(0.52, 0.24, 0.52);
  const arcadeArchGeo = createPointedArchArchitrave(2.15, 3.45, 1.55, 2.65, 0.42, 0.03);
  const arcadeRoofGeo = new THREE.BoxGeometry(6.6, 0.36, 1.45);
  geometriesToDispose.push(colShaftGeo, colCapGeo, arcadeArchGeo, arcadeRoofGeo);

  for (const side of [-1, 1] as const) {
    const wing = new THREE.Group();
    wing.position.set(side * 9.8, 0.22, 1.4);
    wing.rotation.y = side * -0.18;

    const roof = new THREE.Mesh(arcadeRoofGeo, materials.limestoneWall);
    roof.position.set(0, 3.62, 0);
    roof.castShadow = true;
    roof.receiveShadow = true;
    wing.add(roof);

    for (let b = -1; b <= 1; b++) {
      const bayX = b * 2.12;
      const archBay = new THREE.Mesh(arcadeArchGeo, materials.limestoneWall);
      archBay.position.set(bayX, 0, 0.48);
      archBay.castShadow = true;
      archBay.receiveShadow = true;
      wing.add(archBay);

      const col = new THREE.Mesh(colShaftGeo, materials.polishedMarble);
      col.position.set(bayX - 1.06, 1.35, -0.45);
      col.castShadow = true;
      wing.add(col);

      const cap = new THREE.Mesh(colCapGeo, materials.polishedMarble);
      cap.position.set(bayX - 1.06, 2.8, -0.45);
      wing.add(cap);
    }

    const endCol = new THREE.Mesh(colShaftGeo, materials.polishedMarble);
    endCol.position.set(3.18, 1.35, -0.45);
    endCol.castShadow = true;
    wing.add(endCol);

    root.add(wing);
  }

  // ---------------------------------------------------------------------------
  // 9. Refined Hanging Brass Fanoos Lanterns inside Grand Pishtaq
  // ---------------------------------------------------------------------------
  const lanternCoords: [number, number, number][] = [
    [-1.12, 4.92, 5.1],
    [1.12, 4.92, 5.1],
  ];
  for (const [lx, ly, lz] of lanternCoords) {
    const lantern = createFanoosLanternGroup(materials, geometriesToDispose);
    lantern.position.set(lx, ly, lz);
    root.add(lantern);
    lanterns.push(lantern);
  }

  // ---------------------------------------------------------------------------
  // 10. Ground Contact AO Shadow Plane
  // ---------------------------------------------------------------------------
  const shadowGeo = new THREE.PlaneGeometry(24, 22);
  geometriesToDispose.push(shadowGeo);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    depthWrite: false,
    opacity: 0.65,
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

// Perimeter Mediterranean / Tropical Sanctuary Cypress Grove (grounds outdoor horizon)
export function createSanctuaryCypressesInstanced(
  material: THREE.MeshStandardMaterial
): {
  mesh: THREE.InstancedMesh;
  dispose: () => void;
} {
  const count = 28;
  const geo = new THREE.ConeGeometry(0.95, 5.4, 12);
  geo.translate(0, 2.7, 0);

  const mesh = new THREE.InstancedMesh(geo, material, count);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    // Arc behind and to the sides of the mosque so front camera remains unobstructed
    const t = i / (count - 1);
    const angle = THREE.MathUtils.lerp(-Math.PI * 0.88, Math.PI * 0.88, t);
    // Keep front view open (-0.38..0.38 skipped behind camera / widened radius)
    const isFrontSector = Math.abs(angle) < 0.45;
    const radius = isFrontSector ? 28 : 19 + ((i * 5) % 4) * 2.2;
    const finalAngle = isFrontSector ? angle + Math.PI : angle;

    const scaleXZ = 0.85 + ((i * 7) % 5) * 0.08;
    const scaleY = 0.82 + ((i * 11) % 6) * 0.1;

    dummy.position.set(Math.sin(finalAngle) * radius, 0, Math.cos(finalAngle) * radius);
    dummy.scale.set(scaleXZ, scaleY, scaleXZ);
    dummy.rotation.y = i * 0.7;
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    const shade = 0.85 + ((i * 3) % 5) * 0.06;
    color.setRGB(0.11 * shade, 0.19 * shade, 0.14 * shade);
    mesh.setColorAt(i, color);
  }

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();

  return {
    mesh,
    dispose: () => {
      geo.dispose();
    },
  };
}

export function createStarfieldInstanced(): {
  mesh: THREE.InstancedMesh;
  dispose: () => void;
} {
  const count = 180;
  // Tiny subtle optical star pinpoints (avoid geometric octahedron crystals)
  const geo = new THREE.SphereGeometry(0.055, 6, 6);
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#f7edd6'),
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const phi = Math.acos(1 - ((i + 0.5) / count) * 0.82);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 34 + (i % 7) * 3.0;

    dummy.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      5 + r * Math.cos(phi) * 0.75,
      r * Math.sin(phi) * Math.sin(theta)
    );
    const s = 0.55 + (i % 4) * 0.22;
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    color.setHex(i % 3 === 0 ? 0xfff5de : i % 3 === 1 ? 0xe6efe6 : 0xf4dca8);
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

export interface FloatingMotesRig {
  mesh: THREE.InstancedMesh;
  update: (elapsed: number, visibility: number) => void;
  dispose: () => void;
}

const _moteDummy = new THREE.Object3D();

export function createFloatingMotesInstanced(): FloatingMotesRig {
  const count = 48;
  // Subtle micro atmospheric dust motes catching light (never cartoon floating diamonds)
  const geo = new THREE.SphereGeometry(0.026, 6, 6);
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffe5b4'),
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  const baseAngles = new Float32Array(count);
  const baseRadii = new Float32Array(count);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    baseAngles[i] = (i / count) * Math.PI * 2 + (i % 5) * 0.37;
    baseRadii[i] = 5.5 + ((i * 13) % 10) * 1.1;
    speeds[i] = 0.26 + ((i * 7) % 6) * 0.08;
    phases[i] = (i * 1.73) % 10;

    color.setHex(i % 2 === 0 ? 0xffebc2 : 0xe3ede4);
    mesh.setColorAt(i, color);
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const update = (elapsed: number, visibility: number) => {
    mat.opacity = 0.16 + visibility * 0.28;
    for (let i = 0; i < count; i++) {
      const yCycle = (elapsed * speeds[i] + phases[i]) % 10.0;
      const radius = baseRadii[i] + Math.sin(elapsed * 0.45 + phases[i]) * 0.35;
      const angle = baseAngles[i] + Math.sin(elapsed * 0.22 + phases[i]) * 0.12;
      const fadeScale = Math.sin((yCycle / 10.0) * Math.PI) * (0.65 + (i % 3) * 0.22);

      _moteDummy.position.set(
        Math.cos(angle) * radius,
        0.7 + yCycle,
        Math.sin(angle) * radius
      );
      _moteDummy.scale.setScalar(Math.max(0.01, fadeScale));
      _moteDummy.updateMatrix();
      mesh.setMatrixAt(i, _moteDummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  update(0, 1);
  mesh.computeBoundingSphere();

  return {
    mesh,
    update,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}
