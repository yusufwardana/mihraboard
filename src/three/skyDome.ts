import * as THREE from 'three';

export interface SkyKeyframeState {
  zenith: THREE.Color;
  mid: THREE.Color;
  horizon: THREE.Color;
  cloudColor: THREE.Color;
  cloudOpacity: number;
  starVisibility: number;
  sunElevation: number; // -1..1
  sunAzimuth: number; // radians
  sunColor: THREE.Color;
  sunIntensity: number;
  keyColor: THREE.Color;
  keyIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  lanternIntensity: number;
  fogDensity: number;
  exposure: number;
  phaseLabel: string;
}

interface RawKeyframe {
  hour: number;
  zenith: string;
  mid: string;
  horizon: string;
  cloudColor: string;
  cloudOpacity: number;
  starVisibility: number;
  sunColor: string;
  sunIntensity: number;
  keyColor: string;
  keyIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  lanternIntensity: number;
  fogDensity: number;
  exposure: number;
}

const SKY_KEYFRAMES: RawKeyframe[] = [
  {
    hour: 0.0, // Tengah malam
    zenith: '#020716',
    mid: '#061433',
    horizon: '#0b2250',
    cloudColor: '#1d3666',
    cloudOpacity: 0.22,
    starVisibility: 1.0,
    sunColor: '#cfe2ff',
    sunIntensity: 0.25,
    keyColor: '#98baff',
    keyIntensity: 1.65,
    hemiSky: '#2e589e',
    hemiGround: '#140f0a',
    hemiIntensity: 0.85,
    lanternIntensity: 3.8,
    fogDensity: 0.016,
    exposure: 1.1,
  },
  {
    hour: 4.5, // Subuh / Fajar menyingsing
    zenith: '#0a1840',
    mid: '#233f7a',
    horizon: '#c26e5c',
    cloudColor: '#e89d86',
    cloudOpacity: 0.36,
    starVisibility: 0.42,
    sunColor: '#ffad78',
    sunIntensity: 0.65,
    keyColor: '#ffc49b',
    keyIntensity: 1.95,
    hemiSky: '#5878ba',
    hemiGround: '#241a18',
    hemiIntensity: 1.02,
    lanternIntensity: 3.1,
    fogDensity: 0.015,
    exposure: 1.08,
  },
  {
    hour: 6.2, // Terbit / Pagi cerah
    zenith: '#16458a',
    mid: '#4b86c7',
    horizon: '#f3be84',
    cloudColor: '#ffe3bf',
    cloudOpacity: 0.44,
    starVisibility: 0.05,
    sunColor: '#ffe29c',
    sunIntensity: 1.15,
    keyColor: '#ffdfb0',
    keyIntensity: 2.55,
    hemiSky: '#7fb2eb',
    hemiGround: '#3d3024',
    hemiIntensity: 1.15,
    lanternIntensity: 1.6,
    fogDensity: 0.012,
    exposure: 1.12,
  },
  {
    hour: 9.5, // Pagi menjelang Dzuhur
    zenith: '#0f3f85',
    mid: '#2e71b8',
    horizon: '#7bb2e3',
    cloudColor: '#e6f0fc',
    cloudOpacity: 0.42,
    starVisibility: 0.0,
    sunColor: '#fff6db',
    sunIntensity: 1.25,
    keyColor: '#fff1d6',
    keyIntensity: 2.8,
    hemiSky: '#7cb2f5',
    hemiGround: '#362e24',
    hemiIntensity: 1.18,
    lanternIntensity: 1.2,
    fogDensity: 0.011,
    exposure: 1.14,
  },
  {
    hour: 12.5, // Dzuhur / Siang terik
    zenith: '#0d3775',
    mid: '#2867ab',
    horizon: '#75a9db',
    cloudColor: '#edf4ff',
    cloudOpacity: 0.45,
    starVisibility: 0.0,
    sunColor: '#fff9e6',
    sunIntensity: 1.35,
    keyColor: '#fff6e3',
    keyIntensity: 3.0,
    hemiSky: '#87bdff',
    hemiGround: '#3d3427',
    hemiIntensity: 1.22,
    lanternIntensity: 1.0,
    fogDensity: 0.011,
    exposure: 1.15,
  },
  {
    hour: 15.8, // Ashar / Sore keemasan
    zenith: '#143266',
    mid: '#44639e',
    horizon: '#df9d56',
    cloudColor: '#ffd49e',
    cloudOpacity: 0.46,
    starVisibility: 0.08,
    sunColor: '#ffcb77',
    sunIntensity: 1.15,
    keyColor: '#ffc885',
    keyIntensity: 2.55,
    hemiSky: '#758fc7',
    hemiGround: '#38261a',
    hemiIntensity: 1.08,
    lanternIntensity: 2.0,
    fogDensity: 0.013,
    exposure: 1.12,
  },
  {
    hour: 18.0, // Maghrib / Senja
    zenith: '#141136',
    mid: '#5c2c5c',
    horizon: '#e06938',
    cloudColor: '#f28b5e',
    cloudOpacity: 0.42,
    starVisibility: 0.55,
    sunColor: '#ff7d45',
    sunIntensity: 0.95,
    keyColor: '#ff9657',
    keyIntensity: 2.35,
    hemiSky: '#6a4b8c',
    hemiGround: '#291510',
    hemiIntensity: 0.96,
    lanternIntensity: 4.1,
    fogDensity: 0.015,
    exposure: 1.13,
  },
  {
    hour: 19.6, // Isya / Awal Malam
    zenith: '#040c24',
    mid: '#091d47',
    horizon: '#122f66',
    cloudColor: '#223e75',
    cloudOpacity: 0.26,
    starVisibility: 0.96,
    sunColor: '#d4e4ff',
    sunIntensity: 0.28,
    keyColor: '#b3cbff',
    keyIntensity: 1.9,
    hemiSky: '#3965ad',
    hemiGround: '#17110b',
    hemiIntensity: 0.9,
    lanternIntensity: 3.8,
    fogDensity: 0.016,
    exposure: 1.11,
  },
  {
    hour: 24.0, // Wrap ke Tengah Malam
    zenith: '#020716',
    mid: '#061433',
    horizon: '#0b2250',
    cloudColor: '#1d3666',
    cloudOpacity: 0.22,
    starVisibility: 1.0,
    sunColor: '#cfe2ff',
    sunIntensity: 0.25,
    keyColor: '#98baff',
    keyIntensity: 1.65,
    hemiSky: '#2e589e',
    hemiGround: '#140f0a',
    hemiIntensity: 0.85,
    lanternIntensity: 3.8,
    fogDensity: 0.016,
    exposure: 1.1,
  },
];

// Scratch colors for zero-GC sampling
const _cA = new THREE.Color();
const _cB = new THREE.Color();

function lerpHex(hexA: string, hexB: string, t: number, out: THREE.Color): void {
  _cA.set(hexA);
  _cB.set(hexB);
  out.copy(_cA).lerp(_cB, t);
}

export function getPhaseLabelForHour(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 3.8 && h < 5.3) return 'Subuh / Fajar';
  if (h >= 5.3 && h < 8.5) return 'Pagi / Dhuha';
  if (h >= 8.5 && h < 14.5) return 'Siang / Dzuhur';
  if (h >= 14.5 && h < 17.3) return 'Sore / Ashar';
  if (h >= 17.3 && h < 18.8) return 'Senja / Maghrib';
  return 'Malam / Isya';
}

export function createEmptySkyState(): SkyKeyframeState {
  return {
    zenith: new THREE.Color('#040c24'),
    mid: new THREE.Color('#091d47'),
    horizon: new THREE.Color('#122f66'),
    cloudColor: new THREE.Color('#223e75'),
    cloudOpacity: 0.25,
    starVisibility: 1.0,
    sunElevation: -0.3,
    sunAzimuth: 0,
    sunColor: new THREE.Color('#d4e4ff'),
    sunIntensity: 0.3,
    keyColor: new THREE.Color('#ffd994'),
    keyIntensity: 2.1,
    hemiSky: new THREE.Color('#3b6cb8'),
    hemiGround: new THREE.Color('#1a120a'),
    hemiIntensity: 0.95,
    lanternIntensity: 3.6,
    fogDensity: 0.016,
    exposure: 1.12,
    phaseLabel: 'Malam / Isya',
  };
}

export function sampleSkyStateAtHour(hourDecimal: number, out: SkyKeyframeState): SkyKeyframeState {
  const h = ((hourDecimal % 24) + 24) % 24;

  let kfA = SKY_KEYFRAMES[0];
  let kfB = SKY_KEYFRAMES[SKY_KEYFRAMES.length - 1];
  for (let i = 0; i < SKY_KEYFRAMES.length - 1; i++) {
    if (h >= SKY_KEYFRAMES[i].hour && h <= SKY_KEYFRAMES[i + 1].hour) {
      kfA = SKY_KEYFRAMES[i];
      kfB = SKY_KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(0.001, kfB.hour - kfA.hour);
  const rawT = (h - kfA.hour) / span;
  // Smoothstep for organic twilight transitions
  const t = rawT * rawT * (3 - 2 * rawT);

  lerpHex(kfA.zenith, kfB.zenith, t, out.zenith);
  lerpHex(kfA.mid, kfB.mid, t, out.mid);
  lerpHex(kfA.horizon, kfB.horizon, t, out.horizon);
  lerpHex(kfA.cloudColor, kfB.cloudColor, t, out.cloudColor);
  lerpHex(kfA.sunColor, kfB.sunColor, t, out.sunColor);
  lerpHex(kfA.keyColor, kfB.keyColor, t, out.keyColor);
  lerpHex(kfA.hemiSky, kfB.hemiSky, t, out.hemiSky);
  lerpHex(kfA.hemiGround, kfB.hemiGround, t, out.hemiGround);

  out.cloudOpacity = THREE.MathUtils.lerp(kfA.cloudOpacity, kfB.cloudOpacity, t);
  out.starVisibility = THREE.MathUtils.lerp(kfA.starVisibility, kfB.starVisibility, t);
  out.sunIntensity = THREE.MathUtils.lerp(kfA.sunIntensity, kfB.sunIntensity, t);
  out.keyIntensity = THREE.MathUtils.lerp(kfA.keyIntensity, kfB.keyIntensity, t);
  out.hemiIntensity = THREE.MathUtils.lerp(kfA.hemiIntensity, kfB.hemiIntensity, t);
  out.lanternIntensity = THREE.MathUtils.lerp(kfA.lanternIntensity, kfB.lanternIntensity, t);
  out.fogDensity = THREE.MathUtils.lerp(kfA.fogDensity, kfB.fogDensity, t);
  out.exposure = THREE.MathUtils.lerp(kfA.exposure, kfB.exposure, t);

  // Celestial arc: Sun rises ~05:45 in East (-X), peaks ~12:00 overhead, sets ~18:00 in West (+X).
  // At night, the Moon arcs gently across the back sky.
  const dayAngle = ((h - 6.0) / 12.0) * Math.PI; // 0 at 06:00, PI/2 at 12:00, PI at 18:00
  if (h >= 5.2 && h <= 18.8) {
    out.sunElevation = Math.sin(THREE.MathUtils.clamp(dayAngle, 0.04, Math.PI - 0.04));
    out.sunAzimuth = THREE.MathUtils.lerp(-1.25, 1.25, (h - 5.2) / 13.6);
  } else {
    // Moon arc during night
    const nightHour = h < 5.2 ? h + 24 : h;
    const nightProgress = (nightHour - 18.8) / 10.4;
    out.sunElevation = 0.25 + Math.sin(nightProgress * Math.PI) * 0.48;
    out.sunAzimuth = THREE.MathUtils.lerp(-0.95, 0.95, nightProgress);
  }

  out.phaseLabel = getPhaseLabelForHour(h);
  return out;
}

export interface AnimatedSkyDomeRig {
  mesh: THREE.Mesh;
  update: (elapsed: number, state: SkyKeyframeState) => void;
  dispose: () => void;
}

export function createAnimatedSkyDome(): AnimatedSkyDomeRig {
  const geo = new THREE.SphereGeometry(95, 48, 32);

  const uniforms = {
    uTime: { value: 0 },
    uZenithColor: { value: new THREE.Color('#040c24') },
    uMidColor: { value: new THREE.Color('#091d47') },
    uHorizonColor: { value: new THREE.Color('#122f66') },
    uCloudColor: { value: new THREE.Color('#223e75') },
    uCloudOpacity: { value: 0.25 },
    uStarVisibility: { value: 1.0 },
    uCelestialDir: { value: new THREE.Vector3(0.2, 0.45, -0.87).normalize() },
    uCelestialColor: { value: new THREE.Color('#d4e4ff') },
    uCelestialIntensity: { value: 0.3 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uZenithColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uCloudColor;
      uniform float uCloudOpacity;
      uniform float uStarVisibility;
      uniform vec3 uCelestialDir;
      uniform vec3 uCelestialColor;
      uniform float uCelestialIntensity;

      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbm(vec2 p) {
        float val = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          val += amp * noise(p);
          p *= 2.04;
          amp *= 0.5;
        }
        return val;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);

        // 3-stop atmospheric sky dome gradient
        vec3 lowerGrad = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.26, h));
        vec3 skyColor = mix(lowerGrad, uZenithColor, smoothstep(0.22, 0.85, h));

        // Celestial sun / moon disc + atmospheric scattering corona
        float sunDot = max(dot(dir, normalize(uCelestialDir)), 0.0);
        float corona = pow(sunDot, 10.0) * 0.42 * uCelestialIntensity;
        float disc = smoothstep(0.9965, 0.9988, sunDot) * 1.15 * uCelestialIntensity;
        skyColor += uCelestialColor * (corona + disc);

        // Drifting procedural clouds projected onto sky hemisphere
        if (dir.y > 0.02) {
          vec2 cloudUv = dir.xz / (dir.y + 0.18);
          vec2 driftA = cloudUv * 0.65 + vec2(uTime * 0.014, uTime * 0.005);
          vec2 driftB = cloudUv * 1.25 - vec2(uTime * 0.009, -uTime * 0.004);
          float n = fbm(driftA) * 0.65 + fbm(driftB) * 0.35;
          float cloudMask = smoothstep(0.46, 0.78, n) * smoothstep(0.02, 0.22, dir.y);
          // Warm rim tint near sun/moon
          vec3 litCloud = mix(uCloudColor, uCloudColor + uCelestialColor * 0.35, pow(sunDot, 4.0) * 0.65);
          skyColor = mix(skyColor, litCloud, cloudMask * uCloudOpacity);
        }

        // Subtle twinkling procedural stars at night/dawn/dusk
        if (uStarVisibility > 0.02 && dir.y > 0.06) {
          vec2 starGrid = floor((dir.xz / (dir.y + 0.35)) * 110.0);
          float starSeed = hash21(starGrid);
          if (starSeed > 0.986) {
            float twinkle = 0.55 + 0.45 * sin(uTime * (1.8 + starSeed * 3.5) + starSeed * 62.0);
            float heightFade = smoothstep(0.06, 0.38, dir.y);
            skyColor += vec3(0.98, 0.92, 0.75) * twinkle * heightFade * uStarVisibility * 0.75;
          }
        }

        gl_FragColor = vec4(skyColor, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, material);
  mesh.renderOrder = -10;

  return {
    mesh,
    update: (elapsed: number, state: SkyKeyframeState) => {
      uniforms.uTime.value = elapsed;
      uniforms.uZenithColor.value.copy(state.zenith);
      uniforms.uMidColor.value.copy(state.mid);
      uniforms.uHorizonColor.value.copy(state.horizon);
      uniforms.uCloudColor.value.copy(state.cloudColor);
      uniforms.uCloudOpacity.value = state.cloudOpacity;
      uniforms.uStarVisibility.value = state.starVisibility;
      uniforms.uCelestialColor.value.copy(state.sunColor);
      uniforms.uCelestialIntensity.value = state.sunIntensity;

      const elevAngle = state.sunElevation * (Math.PI * 0.44);
      const cosE = Math.cos(elevAngle);
      uniforms.uCelestialDir.value
        .set(
          Math.sin(state.sunAzimuth) * cosE,
          Math.sin(elevAngle),
          -Math.cos(state.sunAzimuth) * cosE
        )
        .normalize();
    },
    dispose: () => {
      geo.dispose();
      material.dispose();
    },
  };
}
