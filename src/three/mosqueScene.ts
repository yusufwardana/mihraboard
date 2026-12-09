import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createFloatingMotesInstanced,
  createMosqueMaterials,
  createMosqueSanctuaryRig,
  createSanctuaryCypressesInstanced,
  createStarfieldInstanced,
} from './mosqueModels';
import { createProceduralTextureSet } from './proceduralTextures';
import {
  createAnimatedSkyDome,
  createEmptySkyState,
  sampleSkyStateAtHour,
} from './skyDome';

export type CameraPresetKey = 'facade' | 'mihrab' | 'dome' | 'aerial';
export type LightingPresetKey = 'auto' | 'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'malam';

interface CameraPreset {
  pos: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<CameraPresetKey, CameraPreset> = {
  facade: { pos: [0, 4.9, 24.4], target: [0, 5.2, 0] },
  mihrab: { pos: [0.3, 3.3, 11.4], target: [0, 3.0, 4.8] },
  dome: { pos: [10.4, 11.2, 13.8], target: [0, 7.6, 0] },
  aerial: { pos: [16.5, 17.5, 18.5], target: [0, 3.2, 0] },
};

const PRESET_HOURS: Record<Exclude<LightingPresetKey, 'auto'>, number> = {
  subuh: 4.55,
  dzuhur: 12.25,
  ashar: 15.65,
  maghrib: 18.0,
  malam: 21.2,
};

// Module-scope scratch math helpers (zero GC inside animation loop)
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _skyState = createEmptySkyState();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface MosqueSceneController {
  setCameraPreset: (preset: CameraPresetKey) => void;
  setLightingMood: (mood: LightingPresetKey) => void;
  setTimeOfDayHour: (hourDecimal: number) => void;
  setAutoRotate: (enabled: boolean) => void;
  setInteractiveMode: (interactive: boolean) => void;
  dispose: () => void;
}

export function mountMosqueScene(
  container: HTMLElement,
  initialHour: number,
  onContextStatus?: (status: 'ready' | 'lost' | 'error') => void
): MosqueSceneController {
  const isSoftwareGl = detectSoftwareWebGL();

  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const scene = new THREE.Scene();
  sampleSkyStateAtHour(initialHour, _skyState);
  scene.background = _skyState.horizon.clone();
  scene.fog = new THREE.FogExp2(_skyState.horizon.getHex(), _skyState.fogDensity);

  const camera = new THREE.PerspectiveCamera(44, width / height, 0.25, 220);
  camera.position.set(...CAMERA_PRESETS.facade.pos);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
  } catch {
    onContextStatus?.('error');
    return {
      setCameraPreset: () => {},
      setLightingMood: () => {},
      setTimeOfDayHour: () => {},
      setAutoRotate: () => {},
      setInteractiveMode: () => {},
      dispose: () => {},
    };
  }

  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = _skyState.exposure;
  const targetPixelRatio = isSoftwareGl
    ? 1
    : width >= 2400
      ? 1
      : Math.min(window.devicePixelRatio, 1.5);
  renderer.setPixelRatio(targetPixelRatio);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  // Studio environment reflections (PMREM + RoomEnvironment) on every device
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.72;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Animated Time-of-Day GLSL Sky Dome
  const skyDome = createAnimatedSkyDome();
  scene.add(skyDome.mesh);

  // Procedural PBR textures & architectural materials
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const textures = createProceduralTextureSet(maxAnisotropy);
  const materials = createMosqueMaterials(textures);

  // Broad Granite Courtyard Ground fading naturally into horizon fog
  const groundGeo = new THREE.CircleGeometry(95, 64);
  const groundMesh = new THREE.Mesh(groundGeo, materials.courtyardFloor);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // Composite Architectural Mosque Sanctuary Hero
  const sanctuary = createMosqueSanctuaryRig(materials, textures);
  scene.add(sanctuary.root);

  // Perimeter Sanctuary Cypress Grove & Optical Starfield
  const cypresses = createSanctuaryCypressesInstanced(materials.cypressFoliage);
  scene.add(cypresses.mesh);

  const starfield = createStarfieldInstanced();
  const starMat = starfield.mesh.material as THREE.MeshBasicMaterial;
  starMat.transparent = true;
  scene.add(starfield.mesh);

  const floatingMotes = createFloatingMotesInstanced();
  scene.add(floatingMotes.mesh);

  // Studio Warm/Cool Architectural Lighting Rig synchronized with sky time-of-day
  const keyLight = new THREE.DirectionalLight(_skyState.keyColor, _skyState.keyIntensity);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 65;
  keyLight.shadow.camera.left = -20;
  keyLight.shadow.camera.right = 20;
  keyLight.shadow.camera.top = 20;
  keyLight.shadow.camera.bottom = -20;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const hemiLight = new THREE.HemisphereLight(
    _skyState.hemiSky,
    _skyState.hemiGround,
    _skyState.hemiIntensity
  );
  scene.add(hemiLight);

  // Subtle warm-sage atmospheric rim light separating dome & minarets from sky
  const rimLight = new THREE.DirectionalLight('#cfe0d4', 0.65);
  rimLight.position.set(-16, 12, -18);
  scene.add(rimLight);

  // Warm sanctuary portal light & subtle architectural facade uplights (active mainly dawn/dusk/night)
  const portalLight = new THREE.PointLight('#ffc87a', _skyState.lanternIntensity, 16, 1.8);
  portalLight.position.set(0, 3.6, 5.4);
  scene.add(portalLight);

  const leftUplight = new THREE.PointLight('#ffd296', 1.4, 18, 1.7);
  leftUplight.position.set(-6.2, 1.2, 6.2);
  scene.add(leftUplight);

  const rightUplight = new THREE.PointLight('#ffd296', 1.4, 18, 1.7);
  rightUplight.position.set(6.2, 1.2, 6.2);
  scene.add(rightUplight);

  // OrbitControls with exponential damping (stationary by default)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...CAMERA_PRESETS.facade.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 7.5;
  controls.maxDistance = 36;
  controls.minPolarAngle = 0.18;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.65;
  controls.enabled = false;

  // State
  let isTransitioningCamera = false;
  let interactiveMode = false;
  let autoRotateDesired = false;
  let activeLightingMode: LightingPresetKey = 'auto';
  let liveHour = initialHour;
  let currentSkyHour = initialHour;

  controls.addEventListener('start', () => {
    isTransitioningCamera = false;
  });

  const applySkyToScene = (elapsedTime: number, hourValue: number) => {
    sampleSkyStateAtHour(hourValue, _skyState);

    skyDome.update(elapsedTime, _skyState);

    if (scene.background instanceof THREE.Color) {
      scene.background.copy(_skyState.horizon);
    }
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(_skyState.horizon);
      scene.fog.density = _skyState.fogDensity;
    }

    // Position directional key light & celestial rim backlight in sync with sun azimuth/elevation
    const skyElev = THREE.MathUtils.lerp(0.08, 0.39, THREE.MathUtils.clamp(_skyState.sunElevation, 0, 1));
    const keyElev = Math.max(0.28, _skyState.sunElevation * (Math.PI * 0.38));
    const cosKey = Math.cos(keyElev);
    const radius = 28;
    keyLight.position.set(
      Math.sin(_skyState.sunAzimuth) * cosKey * radius,
      Math.sin(keyElev) * radius,
      Math.max(9, Math.abs(Math.cos(_skyState.sunAzimuth)) * cosKey * radius)
    );
    keyLight.color.copy(_skyState.keyColor);
    keyLight.intensity = _skyState.keyIntensity;

    // Backlight aligned directly with the visible sun/moon disc behind the mosque (-Z)
    const cosSky = Math.cos(skyElev);
    rimLight.position.set(
      Math.sin(_skyState.sunAzimuth) * cosSky * 28,
      Math.sin(skyElev) * 28,
      -Math.cos(_skyState.sunAzimuth) * cosSky * 28
    );
    rimLight.color.copy(_skyState.sunColor);
    rimLight.intensity = 0.55 + _skyState.sunIntensity * 0.75;

    hemiLight.color.copy(_skyState.hemiSky);
    hemiLight.groundColor.copy(_skyState.hemiGround);
    hemiLight.intensity = _skyState.hemiIntensity;

    renderer.toneMappingExposure = _skyState.exposure;

    // Show/hide 3D instanced starfield smoothly with nightfall
    starfield.mesh.visible = _skyState.starVisibility > 0.02;
    starMat.opacity = _skyState.starVisibility;

    // Architectural interior windows & facade uplights glow naturally at dusk/night, soften in daylight
    const nightWeight = THREE.MathUtils.clamp(_skyState.lanternIntensity / 3.5, 0.12, 1.0);
    materials.lanternCore.emissiveIntensity = 0.45 + _skyState.lanternIntensity * 0.35;
    materials.windowGlazing.emissiveIntensity = 0.15 + nightWeight * 0.95;

    const uplightPower = nightWeight * 2.1;
    leftUplight.intensity = uplightPower;
    rightUplight.intensity = uplightPower;
  };

  applySkyToScene(0, currentSkyHour);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  onContextStatus?.('ready');

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    onContextStatus?.('lost');
  };
  const handleContextRestored = () => {
    onContextStatus?.('ready');
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

  const handleResize = () => {
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    const nextRatio = isSoftwareGl
      ? 1
      : w >= 2400
        ? 1
        : Math.min(window.devicePixelRatio, 1.5);
    renderer.setPixelRatio(nextRatio);
  };
  window.addEventListener('resize', handleResize);

  // Animation loop with software WebGL pacing
  let disposed = false;
  let frameId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  const afterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  };

  const tick = () => {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    elapsed += dt;

    // Smoothly transition sky hour toward either live clock or selected preset
    const targetHour =
      activeLightingMode === 'auto' ? liveHour : PRESET_HOURS[activeLightingMode];
    let diff = targetHour - currentSkyHour;
    if (diff > 12) diff -= 24;
    if (diff < -12) diff += 24;
    currentSkyHour = ((currentSkyHour + diff * (1 - Math.exp(-3.2 * dt))) % 24 + 24) % 24;

    applySkyToScene(elapsed, currentSkyHour);

    // Gentle breeze swaying of the brass fanoos lanterns inside the pishtaq arch
    for (let i = 0; i < sanctuary.lanterns.length; i++) {
      const lantern = sanctuary.lanterns[i];
      lantern.rotation.z = Math.sin(elapsed * 1.4 + i * 1.2) * 0.045;
      lantern.rotation.x = Math.cos(elapsed * 1.05 + i) * 0.025;
    }

    // Subtle warm sanctuary lantern light breathing
    portalLight.intensity =
      _skyState.lanternIntensity * (0.9 + Math.sin(elapsed * 2.2) * 0.08);

    // Subtle atmospheric motes + gentle starfield drift (mosque & minarets stay stationary)
    floatingMotes.update(elapsed, _skyState.starVisibility);
    starfield.mesh.rotation.y = elapsed * 0.008;

    // Smooth exponential camera preset transition
    if (isTransitioningCamera) {
      const alpha = 1 - Math.exp(-4.5 * dt);
      camera.position.lerp(_targetCamPos, alpha);
      controls.target.lerp(_targetLookAt, alpha);

      if (
        camera.position.distanceToSquared(_targetCamPos) < 0.002 &&
        controls.target.distanceToSquared(_targetLookAt) < 0.002
      ) {
        camera.position.copy(_targetCamPos);
        controls.target.copy(_targetLookAt);
        isTransitioningCamera = false;
      }
    }

    controls.autoRotate = !isSoftwareGl && interactiveMode && autoRotateDesired;
    controls.autoRotateSpeed = 0.65;
    controls.update();

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  };

  if (isSoftwareGl) {
    renderer.render(scene, camera);
    afterDraw(tick);
  } else {
    frameId = requestAnimationFrame(tick);
  }

  return {
    setCameraPreset: (preset: CameraPresetKey) => {
      const cfg = CAMERA_PRESETS[preset];
      _targetCamPos.set(...cfg.pos);
      _targetLookAt.set(...cfg.target);
      isTransitioningCamera = true;
    },
    setLightingMood: (moodKey: LightingPresetKey) => {
      activeLightingMode = moodKey;
    },
    setTimeOfDayHour: (hourDecimal: number) => {
      liveHour = hourDecimal;
    },
    setAutoRotate: (enabled: boolean) => {
      autoRotateDesired = enabled;
    },
    setInteractiveMode: (interactive: boolean) => {
      interactiveMode = interactive;
      controls.enabled = interactive;
      if (!interactive) {
        const cfg = CAMERA_PRESETS.facade;
        _targetCamPos.set(...cfg.pos);
        _targetLookAt.set(...cfg.target);
        isTransitioningCamera = true;
      }
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      controls.dispose();
      skyDome.dispose();
      sanctuary.dispose();
      cypresses.dispose();
      starfield.dispose();
      floatingMotes.dispose();
      groundGeo.dispose();
      materials.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
