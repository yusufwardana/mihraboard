import * as THREE from 'three';

export interface SkyKeyframeState {
  zenith: THREE.Color;
  mid: THREE.Color;
  horizon: THREE.Color;
  cloudColor: THREE.Color;
  cloudShadow: THREE.Color;
  cloudOpacity: number;
  starVisibility: number;
  sunElevation: number;
  sunAzimuth: number;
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
  cloudShadow: string;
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

// Naturalistic emerald-obsidian, bronze twilight, and misty sage-ivory sky palettes (non-blue)
const SKY_KEYFRAMES: RawKeyframe[] = [
  {
    hour: 0.0,
    zenith: '#040d0a',
    mid: '#091b14',
    horizon: '#122b21',
    cloudColor: '#233b32',
    cloudShadow: '#0b1612',
    cloudOpacity: 0.42,
    starVisibility: 1.0,
    sunColor: '#efe6cf',
    sunIntensity: 0.45,
    keyColor: '#d4ceb8',
    keyIntensity: 1.38,
    hemiSky: '#2e5243',
    hemiGround: '#1a1510',
    hemiIntensity: 0.82,
    lanternIntensity: 3.4,
    fogDensity: 0.011,
    exposure: 1.08,
  },
  {
    hour: 4.5,
    zenith: '#131016',
    mid: '#382a34',
    horizon: '#a66248',
    cloudColor: '#db9a7d',
    cloudShadow: '#3d3034',
    cloudOpacity: 0.56,
    starVisibility: 0.45,
    sunColor: '#f7b68a',
    sunIntensity: 0.72,
    keyColor: '#efc09b',
    keyIntensity: 1.85,
    hemiSky: '#6e575e',
    hemiGround: '#241c17',
    hemiIntensity: 0.95,
    lanternIntensity: 2.8,
    fogDensity: 0.011,
    exposure: 1.08,
  },
  {
    hour: 6.2,
    zenith: '#21453a',
    mid: '#52786a',
    horizon: '#e8c49b',
    cloudColor: '#f7e6cf',
    cloudShadow: '#737d75',
    cloudOpacity: 0.58,
    starVisibility: 0.04,
    sunColor: '#ffdfb0',
    sunIntensity: 1.15,
    keyColor: '#ffdfba',
    keyIntensity: 2.45,
    hemiSky: '#8ca89a',
    hemiGround: '#403428',
    hemiIntensity: 1.12,
    lanternIntensity: 1.2,
    fogDensity: 0.009,
    exposure: 1.1,
  },
  {
    hour: 9.5,
    zenith: '#244a3f',
    mid: '#547d6f',
    horizon: '#c2cfc2',
    cloudColor: '#f7f6f0',
    cloudShadow: '#85948a',
    cloudOpacity: 0.54,
    starVisibility: 0.0,
    sunColor: '#fff6e0',
    sunIntensity: 1.2,
    keyColor: '#fff0d6',
    keyIntensity: 2.75,
    hemiSky: '#9eb8a8',
    hemiGround: '#3d342a',
    hemiIntensity: 1.16,
    lanternIntensity: 0.6,
    fogDensity: 0.0085,
    exposure: 1.12,
  },
  {
    hour: 12.5,
    zenith: '#21463c',
    mid: '#4e7568',
    horizon: '#c9d4c7',
    cloudColor: '#faf8f2',
    cloudShadow: '#839187',
    cloudOpacity: 0.56,
    starVisibility: 0.0,
    sunColor: '#fff9ea',
    sunIntensity: 1.25,
    keyColor: '#fff4e3',
    keyIntensity: 2.95,
    hemiSky: '#a4bfb0',
    hemiGround: '#42392d',
    hemiIntensity: 1.2,
    lanternIntensity: 0.45,
    fogDensity: 0.0085,
    exposure: 1.12,
  },
  {
    hour: 15.8,
    zenith: '#2c3d38',
    mid: '#68695e',
    horizon: '#d4a679',
    cloudColor: '#f2d9b8',
    cloudShadow: '#6d6960',
    cloudOpacity: 0.58,
    starVisibility: 0.05,
    sunColor: '#ffd499',
    sunIntensity: 1.12,
    keyColor: '#ffd099',
    keyIntensity: 2.45,
    hemiSky: '#9e9784',
    hemiGround: '#3b2d20',
    hemiIntensity: 1.04,
    lanternIntensity: 1.6,
    fogDensity: 0.0095,
    exposure: 1.09,
  },
  {
    hour: 18.0,
    zenith: '#1a161b',
    mid: '#523438',
    horizon: '#c9744d',
    cloudColor: '#e89b72',
    cloudShadow: '#3c2d30',
    cloudOpacity: 0.6,
    starVisibility: 0.52,
    sunColor: '#ff9e66',
    sunIntensity: 0.95,
    keyColor: '#ffa86e',
    keyIntensity: 2.05,
    hemiSky: '#755354',
    hemiGround: '#291a12',
    hemiIntensity: 0.92,
    lanternIntensity: 3.6,
    fogDensity: 0.011,
    exposure: 1.1,
  },
  {
    hour: 19.6,
    zenith: '#06110d',
    mid: '#0c2219',
    horizon: '#17362a',
    cloudColor: '#29453a',
    cloudShadow: '#0d1a15',
    cloudOpacity: 0.44,
    starVisibility: 0.95,
    sunColor: '#efe6cf',
    sunIntensity: 0.45,
    keyColor: '#d9d2bc',
    keyIntensity: 1.5,
    hemiSky: '#376150',
    hemiGround: '#1a1510',
    hemiIntensity: 0.84,
    lanternIntensity: 3.5,
    fogDensity: 0.011,
    exposure: 1.08,
  },
  {
    hour: 24.0,
    zenith: '#040d0a',
    mid: '#091b14',
    horizon: '#122b21',
    cloudColor: '#233b32',
    cloudShadow: '#0b1612',
    cloudOpacity: 0.42,
    starVisibility: 1.0,
    sunColor: '#efe6cf',
    sunIntensity: 0.45,
    keyColor: '#d4ceb8',
    keyIntensity: 1.38,
    hemiSky: '#2e5243',
    hemiGround: '#1a1510',
    hemiIntensity: 0.82,
    lanternIntensity: 3.4,
    fogDensity: 0.011,
    exposure: 1.08,
  },
];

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
    zenith: new THREE.Color('#06110d'),
    mid: new THREE.Color('#0c2219'),
    horizon: new THREE.Color('#17362a'),
    cloudColor: new THREE.Color('#29453a'),
    cloudShadow: new THREE.Color('#0d1a15'),
    cloudOpacity: 0.44,
    starVisibility: 0.95,
    sunElevation: 0.3,
    sunAzimuth: 0,
    sunColor: new THREE.Color('#efe6cf'),
    sunIntensity: 0.45,
    keyColor: new THREE.Color('#d9d2bc'),
    keyIntensity: 1.5,
    hemiSky: new THREE.Color('#376150'),
    hemiGround: new THREE.Color('#1a1510'),
    hemiIntensity: 0.84,
    lanternIntensity: 3.5,
    fogDensity: 0.011,
    exposure: 1.08,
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
  const t = rawT * rawT * (3 - 2 * rawT);

  lerpHex(kfA.zenith, kfB.zenith, t, out.zenith);
  lerpHex(kfA.mid, kfB.mid, t, out.mid);
  lerpHex(kfA.horizon, kfB.horizon, t, out.horizon);
  lerpHex(kfA.cloudColor, kfB.cloudColor, t, out.cloudColor);
  lerpHex(kfA.cloudShadow, kfB.cloudShadow, t, out.cloudShadow);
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

  const dayAngle = ((h - 5.5) / 13.0) * Math.PI;
  if (h >= 5.2 && h <= 18.8) {
    // East (+X right) at sunrise -> apex above dome at Dzuhur -> West (-X left) at sunset
    const dayProgress = THREE.MathUtils.clamp((h - 5.2) / 13.6, 0, 1);
    out.sunElevation = 0.08 + Math.sin(THREE.MathUtils.clamp(dayAngle, 0.04, Math.PI - 0.04)) * 0.88;
    out.sunAzimuth = THREE.MathUtils.lerp(0.68, -0.68, dayProgress);
  } else {
    const nightHour = h < 5.2 ? h + 24 : h;
    const nightProgress = THREE.MathUtils.clamp((nightHour - 18.8) / 10.4, 0, 1);
    out.sunElevation = 0.18 + Math.sin(nightProgress * Math.PI) * 0.62;
    out.sunAzimuth = THREE.MathUtils.lerp(0.55, -0.55, nightProgress);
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
  const geo = new THREE.SphereGeometry(110, 48, 32);

  const uniforms = {
    uTime: { value: 0 },
    uZenithColor: { value: new THREE.Color('#06110d') },
    uMidColor: { value: new THREE.Color('#0c2219') },
    uHorizonColor: { value: new THREE.Color('#17362a') },
    uCloudColor: { value: new THREE.Color('#29453a') },
    uCloudShadow: { value: new THREE.Color('#0d1a15') },
    uCloudOpacity: { value: 0.44 },
    uStarVisibility: { value: 0.95 },
    uCelestialDir: { value: new THREE.Vector3(0.2, 0.45, -0.87).normalize() },
    uCelestialColor: { value: new THREE.Color('#efe6cf') },
    uCelestialIntensity: { value: 0.45 },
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
      uniform vec3 uCloudShadow;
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
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++) {
          val += amp * noise(p);
          p = rot * p * 2.03;
          amp *= 0.5;
        }
        return val;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);

        // Physically grounded Rayleigh atmospheric sky dome gradient
        vec3 lowerGrad = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));
        vec3 skyColor = mix(lowerGrad, uZenithColor, smoothstep(0.18, 0.82, h));

        // Subtle Mie horizon scattering haze
        float horizonMist = pow(1.0 - h, 4.5);
        skyColor = mix(skyColor, uHorizonColor * 1.08, horizonMist * 0.45);

        // Realistic celestial sun/moon glow + crisp optical disc
        vec3 cDir = normalize(uCelestialDir);
        float sunDot = max(dot(dir, cDir), 0.0);
        float mieGlow = pow(sunDot, 9.0) * 0.36 + pow(sunDot, 48.0) * 0.55;
        float disc = smoothstep(0.9985, 0.9994, sunDot) * 2.1;

        // Multi-octave 3D-shaded cumulus & high cirrus cloud deck
        float cloudAlpha = 0.0;
        vec3 shadedCloud = uCloudColor;
        if (dir.y > 0.01) {
          vec2 cloudUv = dir.xz / (dir.y + 0.14);
          vec2 wind = vec2(uTime * 0.022, uTime * 0.006);
          vec2 samplePos = cloudUv * 0.54 + wind;
          float baseDensity = fbm(samplePos) * 0.68 + fbm(cloudUv * 1.25 - wind * 0.6) * 0.32;

          // Directional cloud self-shadowing toward celestial light
          vec2 lightStep = normalize(cDir.xz + vec2(0.001, 0.001)) * 0.085;
          float litDensity = fbm(samplePos + lightStep) * 0.68 + fbm((cloudUv + lightStep) * 1.25 - wind * 0.6) * 0.32;
          float cloudDepth = clamp((baseDensity - litDensity) * 3.2 + 0.55, 0.0, 1.0);

          float cloudMask = smoothstep(0.47, 0.76, baseDensity) * smoothstep(0.01, 0.16, dir.y);
          shadedCloud = mix(uCloudShadow, uCloudColor, cloudDepth);
          // Warm silver-lining forward scatter near the sun/moon
          shadedCloud += uCelestialColor * pow(sunDot, 6.0) * 0.48 * cloudDepth;
          cloudAlpha = cloudMask * uCloudOpacity;
        }

        // Solar disc sits behind clouds while Mie atmospheric glow diffuses through
        float discVisibility = 1.0 - cloudAlpha * 0.85;
        skyColor += uCelestialColor * (mieGlow + disc * discVisibility) * uCelestialIntensity;
        skyColor = mix(skyColor, shadedCloud, cloudAlpha);

        // Crisp pinpoint optical stars (sub-cell distance radial falloff, never boxy squares)
        if (uStarVisibility > 0.02 && dir.y > 0.06) {
          vec2 st = (dir.xz / (dir.y + 0.35)) * 68.0;
          vec2 cell = floor(st);
          vec2 f = fract(st) - 0.5;
          float starSeed = hash21(cell);
          if (starSeed > 0.968) {
            vec2 offset = vec2(hash21(cell + 13.1), hash21(cell + 29.7)) - 0.5;
            float d = length(f - offset * 0.65);
            float pointSize = mix(0.09, 0.16, fract(starSeed * 43.0));
            float starDisc = smoothstep(pointSize, 0.0, d);
            float twinkle = 0.7 + 0.3 * sin(uTime * (1.8 + starSeed * 3.0) + starSeed * 57.0);
            float heightFade = smoothstep(0.06, 0.32, dir.y);
            skyColor += vec3(0.96, 0.95, 0.88) * starDisc * twinkle * heightFade * uStarVisibility * 0.85;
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
      uniforms.uCloudShadow.value.copy(state.cloudShadow);
      uniforms.uCloudOpacity.value = state.cloudOpacity;
      uniforms.uStarVisibility.value = state.starVisibility;
      uniforms.uCelestialColor.value.copy(state.sunColor);
      uniforms.uCelestialIntensity.value = state.sunIntensity;

      // Keep scenic celestial altitude within visible sky dome framing (approx 5° to 23° elevation)
      const elevAngle = THREE.MathUtils.lerp(0.08, 0.39, THREE.MathUtils.clamp(state.sunElevation, 0, 1));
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
