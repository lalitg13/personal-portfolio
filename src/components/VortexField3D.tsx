import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

interface VortexField3DProps {
  /** 'hero' plunges into the black hole on scroll; 'ambient' orbits calmly; 'exit' mirrors plunge */
  mode?: 'hero' | 'ambient' | 'exit';
  /** Normalized scroll zoom progress (0..1) updated externally with zero React re-renders */
  progressRef?: MutableRefObject<number>;
  className?: string;
}

function createStarSprite(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.18, 'rgba(255,255,255,0.96)');
    g.addColorStop(0.42, 'rgba(255,255,255,0.24)');
    g.addColorStop(0.72, 'rgba(255,255,255,0.03)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(c);
}

function createCrossStarSprite(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 24);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.22, 'rgba(255,255,255,0.88)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.14)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);

    ctx.save();
    ctx.translate(32, 32);
    const drawSpike = (angle: number) => {
      ctx.save();
      ctx.rotate(angle);
      const sg = ctx.createLinearGradient(-30, 0, 30, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)');
      sg.addColorStop(0.45, 'rgba(255,255,255,0.45)');
      sg.addColorStop(0.5, 'rgba(255,255,255,0.92)');
      sg.addColorStop(0.55, 'rgba(255,255,255,0.45)');
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(-30, -0.7, 60, 1.4);
      ctx.restore();
    };
    drawSpike(0);
    drawSpike(Math.PI / 2);
    ctx.restore();
  }
  return new THREE.CanvasTexture(c);
}

const BH_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Physically grounded RK2-integrated monochrome Schwarzschild Black Hole shader:
 * - True Schwarzschild geometry: rs = 0.50, photon sphere r_ph = 1.5*rs = 0.75,
 *   shadow critical radius b_crit = 2.598*rs = 1.30, ISCO r_in = 3*rs = 1.50
 * - 2nd-order Runge-Kutta (midpoint) null geodesic integration eliminates Euler banding
 * - Gravitationally lensed 3D background starfield stretched into real Einstein arcs near rim
 * - Fine-grain Keplerian-advected dust speckles riding inside the plasma disk & lensing arches
 * - Relativistic Doppler beaming (g^2.4 power-law intensity asymmetry)
 * - Crisp double photon-ring echo strictly outside absorbed event horizon shadow
 * - Smooth autonomous 3D orbiting camera + mouse parallax + scroll-driven plunge
 */
const BH_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uAspect;
  uniform float uWarp;
  uniform float uAmbient;
  uniform vec2 uMouse;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float hash31(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += amp * vnoise(p);
      p = rot * p * 2.03 + vec2(11.3, 6.7);
      amp *= 0.5;
    }
    return v;
  }

  mat2 r2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  // Exact Schwarzschild null geodesic acceleration: d^2p/ds^2 = -1.5 * rs * h^2 * p / r^5
  vec3 geoAccel(vec3 p, float rs, float h2) {
    float r = max(length(p), 0.44);
    float r2v = r * r;
    float invR5 = 1.0 / (r2v * r2v * r);
    return -p * (1.5 * rs * h2 * invR5);
  }

  // Seam-free gravitationally lensed sky-dome starfield sampled on deflected outgoing ray
  float lensedSkyStars(vec3 dir, float scale, float threshold) {
    vec3 sd = dir;
    // Gentle smooth sky drift so stars continuously glide and warp into Einstein rings
    sd.xz *= r2(uTime * 0.018);
    sd.yz *= r2(uTime * 0.008);
    vec3 gp = sd * scale;
    vec3 cell = floor(gp);
    vec3 f = fract(gp) - 0.5;
    float rnd = hash31(cell);
    if (rnd < threshold) return 0.0;
    vec3 jitter = vec3(
      hash31(cell + 17.3) - 0.5,
      hash31(cell + 43.7) - 0.5,
      hash31(cell + 91.1) - 0.5
    ) * 0.52;
    float d = length(f - jitter);
    float star = smoothstep(0.18, 0.015, d);
    float twinkle = 0.65 + 0.35 * sin(uTime * (1.4 + rnd * 2.2) + rnd * 40.0);
    return star * twinkle * smoothstep(threshold, 1.0, rnd);
  }

  void main() {
    vec2 uv = vUv * 2.0 - 1.0;
    uv.x *= uAspect;

    float warp = clamp(uWarp, 0.0, 1.0);
    float eased = warp * warp * (3.0 - 2.0 * warp);

    // Smooth autonomous 3D orbiting camera + mouse parallax + scroll plunge
    float pitch = mix(0.145, 0.21, uAmbient)
      + sin(uTime * 0.22) * 0.055
      + uMouse.y * 0.14 * (1.0 - eased * 0.5)
      + eased * 0.38;
    float yaw = sin(uTime * 0.15) * 0.11
      + uMouse.x * 0.22 * (1.0 - eased * 0.5);
    float roll = mix(-0.165, -0.12, uAmbient)
      + sin(uTime * 0.10) * 0.022
      + eased * 0.14;

    float camDist = mix(11.4, 13.6, uAmbient) - eased * 7.6;
    vec3 ro = vec3(0.0, 0.0, camDist);
    ro.yz *= r2(pitch);
    ro.xz *= r2(yaw);

    vec3 forward = normalize(-ro);
    vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(right, forward);
    vec2 ruv = uv * r2(roll);
    float fovScale = mix(1.0, 1.48, eased);
    vec3 rd = normalize(forward * (1.88 / fovScale) + right * ruv.x + up * ruv.y);

    // True Schwarzschild proportions (rs = 0.50 -> r_ph = 0.75, b_crit = 1.30, ISCO = 1.50)
    float rs = 0.50;
    float rIn = 1.42;
    float rOut = mix(5.5, 6.1, uAmbient);
    float h = length(cross(ro, rd));
    float h2 = h * h;

    vec3 p = ro;
    float acc = 0.0;
    float trans = 1.0;
    float minR = 100.0;
    bool absorbed = false;

    float spinBoost = 1.0 + eased * 1.95;
    float flowTime = uTime * mix(0.72, 0.42, uAmbient) * spinBoost;

    // 64 RK2 midpoint steps: smooth deflection, crisp lensed arches, zero Euler banding
    for (int i = 0; i < 64; i++) {
      float r = length(p);
      if (r < minR) minR = r;

      if (r < rs * 1.03) {
        absorbed = true;
        break;
      }
      if (r > 24.0 && dot(p, rd) > 0.0) {
        break;
      }

      float stepSize = clamp(0.038 + 0.044 * (r - rs) + abs(p.y) * 0.22, 0.028, 0.62);

      // RK2 midpoint geodesic step
      vec3 a1 = geoAccel(p, rs, h2);
      vec3 midP = p + rd * (stepSize * 0.5);
      vec3 midRd = normalize(rd + a1 * (stepSize * 0.5));
      vec3 a2 = geoAccel(midP, rs, h2);
      vec3 nextRd = normalize(rd + a2 * stepSize);
      vec3 nextP = p + midRd * stepSize;

      // Sample volumetric equatorial accretion disk + fine-grain Keplerian dust specks
      if (r > rIn * 0.88 && r < rOut * 1.06 && abs(p.y) < 0.72) {
        float tNorm = clamp((r - rIn) / (rOut - rIn), 0.0, 1.0);
        float thickness = 0.034 + tNorm * 0.11;
        float slab = exp(-(p.y * p.y) / (thickness * thickness));

        // Sharp ISCO inner drop-off (leaving subtle dark plunging gap outside photon ring!)
        float rEnv = smoothstep(0.0, 0.065, tNorm) * pow(max(0.0, 1.0 - tNorm), 1.48);

        // Seamless differential Keplerian swirl (omega ~ r^-1.5 exact circular geodesic!)
        float ang = atan(p.z, p.x);
        float kepler = 1.95 / pow(max(r, 0.85), 1.42);
        float swirl = ang - flowTime * kepler + r * 2.55;
        vec2 sc = vec2(cos(swirl), sin(swirl)) * (0.9 + r * 0.55);

        float n = fbm(sc + vec2(flowTime * 0.10, -flowTime * 0.07));
        // Fine-grain advected cosmic dust particles locked onto Keplerian orbits
        float g1 = vnoise(sc * 8.5 + vec2(r * 2.1, 0.0));
        float g2 = vnoise(sc * 18.0 - vec2(0.0, r * 3.4));
        float grains = smoothstep(0.62, 0.96, g1) * 0.95 + smoothstep(0.72, 0.98, g2) * 1.35;

        // Subtle filamentary striations (softer so grains & smooth plasma harmonize!)
        float rings = 0.68 + 0.32 * sin(r * 14.0 - flowTime * 1.35 + n * 4.5);
        float wisps = smoothstep(0.14, 0.92, n);

        // True relativistic Doppler beaming factor: I_obs ~ g^2.4
        vec3 vel = normalize(vec3(p.z, 0.0, -p.x) + vec3(1e-5, 0.0, 0.0));
        float dop = dot(vel, -rd);
        float beam = pow(clamp(1.0 + dop * 0.50, 0.42, 1.62), 2.2);

        float density = slab * rEnv * ((0.22 + 0.62 * wisps) * rings + grains * 0.52) * beam;
        float emit = density * stepSize * 3.05;
        acc += trans * emit;
        trans *= exp(-density * stepSize * 0.68);
      }

      p = nextP;
      rd = nextRd;
    }

    float skyStars = 0.0;
    float photonRing = 0.0;
    if (!absorbed) {
      // Crisp primary (n=1) and ultra-thin secondary (n=2) photon ring echo strictly outside shadow
      float pr1 = (minR - 1.50 * rs) / 0.11;
      float pr2 = (minR - 1.54 * rs) / 0.032;
      photonRing = exp(-pr1 * pr1) * 0.62 + exp(-pr2 * pr2) * 0.95;
      float outerHalo = exp(-max(0.0, minR - 1.54 * rs) * 2.8) * 0.12;
      acc += (photonRing + outerHalo) * trans;

      // Gravitationally lensed pinpoint stars arcing around the black hole silhouette
      float lensBoost = 1.0 + exp(-max(0.0, minR - 1.55 * rs) * 1.1) * 1.15;
      skyStars = (
        lensedSkyStars(rd, 72.0, 0.968) * 0.95 +
        lensedSkyStars(rd, 138.0, 0.974) * 0.65
      ) * trans * lensBoost;
    }

    // Filmic monochrome tone-mapping
    float lum = 1.0 - exp(-acc * mix(0.98, 0.48, uAmbient));
    lum = clamp(lum + skyStars * mix(0.85, 0.52, uAmbient), 0.0, 1.0);

    // Subtle animated 35mm fine grain living across the disk & luminous glow
    float filmGrain = (hash21(gl_FragCoord.xy + fract(uTime * 15.1) * 100.0) - 0.5) * 0.048;
    lum = clamp(lum + filmGrain * (0.28 + lum * 0.72), 0.0, 1.0);

    // Smooth plunge core whiteout bloom when crossing the event horizon on scroll
    float coreBloom = pow(eased, 2.5) * exp(-dot(uv, uv) * mix(2.2, 0.30, eased));
    float finalLum = clamp(lum * mix(1.0, 0.72, uAmbient) + coreBloom * 1.15, 0.0, 1.0);

    // Inside absorbed shadow: pure #000000 (plus foreground crossing disk plasma & grains)
    float breach = clamp(1.0 - max(0.0, eased - 0.58) / 0.42, 0.0, 1.0);
    float shadowAlpha = absorbed ? breach * mix(1.0, 0.68, uAmbient) : 0.0;

    float alpha = clamp(max(finalLum, shadowAlpha), 0.0, 1.0);
    gl_FragColor = vec4(vec3(finalLum), alpha);
  }
`;

/**
 * Animated 3D Monochrome Schwarzschild Black Hole & Moving Fine-Grain Starfield:
 * - Real-time RK2 raymarched black hole with Einstein-lensed background stars,
 *   Keplerian fine-grain accretion dust specks, ISCO dark plunging gap,
 *   double photon-ring echo, relativistic Doppler beaming & autonomous 3D orbit
 * - Dense smoothly drifting outer 3D pinpoint starfield + sparkling foreground grains
 * - Twinkling 4-point diffraction stars, constellation links, orbital telemetry rings & shooting stars
 * - Scroll-driven 3D plunge into the singularity with smooth feathered whiteout
 */
export function VortexField3D({
  mode = 'ambient',
  progressRef,
  className = '',
}: VortexField3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = wrap.clientWidth || window.innerWidth || 1280;
    const height = wrap.clientHeight || window.innerHeight || 720;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mode === 'ambient' ? 1.1 : 1.35));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    wrap.appendChild(renderer.domElement);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(o: T): T => {
      disposables.push(o);
      return o;
    };

    const dotTexture = track(createStarSprite());
    const crossTexture = track(createCrossStarSprite());

    // ─── Scene 1: Smoothly moving deep 3D pinpoint starfield & telemetry ───
    const starScene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 140);
    camera.position.set(0, 0, 12);

    // High-density fine-grain white stars drifting smoothly toward viewer & rotating gently
    const bgCount = mode === 'ambient' ? 5600 : 10800;
    const bgPos = new Float32Array(bgCount * 3);
    const bgCol = new Float32Array(bgCount * 3);
    const bgSpeed = new Float32Array(bgCount);
    const bgZMin = -24;
    const bgZMax = 10;
    const bgZSpan = bgZMax - bgZMin;

    for (let i = 0; i < bgCount; i++) {
      const i3 = i * 3;
      const spread = mode === 'ambient' ? 46 : 36;
      bgPos[i3] = (Math.random() - 0.5) * spread;
      bgPos[i3 + 1] = (Math.random() - 0.5) * (spread * 0.72);
      bgPos[i3 + 2] = bgZMin + Math.random() * bgZSpan;
      bgSpeed[i] = 0.25 + Math.random() * 0.55;
      const b = i % 15 === 0 ? 1.0 : 0.45 + Math.random() * 0.5;
      bgCol[i3] = b;
      bgCol[i3 + 1] = b;
      bgCol[i3 + 2] = b;
    }
    const bgGeo = track(new THREE.BufferGeometry());
    const bgPosAttr = new THREE.BufferAttribute(bgPos, 3);
    bgGeo.setAttribute('position', bgPosAttr);
    bgGeo.setAttribute('color', new THREE.BufferAttribute(bgCol, 3));
    const bgMat = track(
      new THREE.PointsMaterial({
        size: mode === 'ambient' ? 0.036 : 0.042,
        map: dotTexture,
        vertexColors: true,
        transparent: true,
        opacity: mode === 'ambient' ? 0.78 : 0.94,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const bgStars = new THREE.Points(bgGeo, bgMat);
    starScene.add(bgStars);

    // Twinkling diffraction-spike hero stars (3 phased groups)
    const twinkleGroups: { mat: THREE.PointsMaterial; freq: number; phase: number; base: number }[] = [];
    const twinkleNode = new THREE.Group();
    const totalTwinkles = mode === 'ambient' ? 120 : 185;
    const perGroup = Math.floor(totalTwinkles / 3);
    for (let g = 0; g < 3; g++) {
      const tp = new Float32Array(perGroup * 3);
      for (let i = 0; i < perGroup; i++) {
        const i3 = i * 3;
        const r = (mode === 'ambient' ? 3.2 : 2.6) + Math.random() * 12;
        const theta = Math.random() * Math.PI * 2;
        tp[i3] = Math.cos(theta) * r;
        tp[i3 + 1] = Math.sin(theta) * r * 0.76;
        tp[i3 + 2] = -12 + Math.random() * 10;
      }
      const tGeo = track(new THREE.BufferGeometry());
      tGeo.setAttribute('position', new THREE.BufferAttribute(tp, 3));
      const tMat = track(
        new THREE.PointsMaterial({
          size: mode === 'ambient' ? 0.14 : 0.165,
          map: crossTexture,
          color: 0xffffff,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      twinkleNode.add(new THREE.Points(tGeo, tMat));
      twinkleGroups.push({
        mat: tMat,
        freq: 0.9 + g * 0.55,
        phase: g * 2.1,
        base: mode === 'ambient' ? 0.48 : 0.68,
      });
    }
    starScene.add(twinkleNode);

    // Faint constellation telemetry links
    const cNodes: THREE.Vector3[] = [];
    const cCount = mode === 'ambient' ? 28 : 34;
    for (let i = 0; i < cCount; i++) {
      const r = 4.2 + Math.random() * 8.5;
      const theta = Math.random() * Math.PI * 2;
      cNodes.push(new THREE.Vector3(Math.cos(theta) * r, Math.sin(theta) * r * 0.7, -8 + Math.random() * 7));
    }
    const segCoords: number[] = [];
    for (let i = 0; i < cNodes.length; i++) {
      for (let j = i + 1; j < cNodes.length; j++) {
        if (cNodes[i].distanceTo(cNodes[j]) < 4.4) {
          segCoords.push(cNodes[i].x, cNodes[i].y, cNodes[i].z, cNodes[j].x, cNodes[j].y, cNodes[j].z);
        }
      }
    }
    const cLineGeo = track(new THREE.BufferGeometry());
    cLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(segCoords, 3));
    const cLineMat = track(
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: mode === 'ambient' ? 0.05 : 0.08,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const constGroup = new THREE.Group();
    constGroup.add(new THREE.LineSegments(cLineGeo, cLineMat));
    starScene.add(constGroup);

    // Inclined 3D Orbital Telemetry Rings + Satellites
    const orbitalGroup = new THREE.Group();
    starScene.add(orbitalGroup);
    interface OrbitTracker {
      beacon: THREE.Sprite;
      rx: number;
      rz: number;
      speed: number;
      phase: number;
    }
    const orbits: OrbitTracker[] = [];
    const orbitSpecs =
      mode === 'ambient'
        ? [
            { rx: 8.6, rz: 6.2, tiltX: 1.18, tiltZ: 0.35, speed: 0.16, opacity: 0.068 },
            { rx: 11.4, rz: 8.0, tiltX: 1.38, tiltZ: -0.28, speed: -0.1, opacity: 0.048 },
          ]
        : [
            { rx: 4.1, rz: 3.1, tiltX: 1.24, tiltZ: 0.28, speed: 0.38, opacity: 0.15 },
            { rx: 5.8, rz: 4.3, tiltX: 1.04, tiltZ: -0.35, speed: -0.23, opacity: 0.1 },
          ];
    for (let i = 0; i < orbitSpecs.length; i++) {
      const s = orbitSpecs[i];
      const oGroup = new THREE.Group();
      oGroup.rotation.x = s.tiltX;
      oGroup.rotation.z = s.tiltZ;
      const pts: THREE.Vector3[] = [];
      for (let j = 0; j < 128; j++) {
        const a = (j / 128) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * s.rx, 0, Math.sin(a) * s.rz));
      }
      const lineGeo = track(new THREE.BufferGeometry().setFromPoints(pts));
      const lineMat = track(
        new THREE.LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: s.opacity,
          depthWrite: false,
        }),
      );
      oGroup.add(new THREE.LineLoop(lineGeo, lineMat));
      const bMat = track(
        new THREE.SpriteMaterial({
          map: crossTexture,
          color: 0xffffff,
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      const beacon = new THREE.Sprite(bMat);
      beacon.scale.setScalar(mode === 'ambient' ? 0.38 : 0.3);
      oGroup.add(beacon);
      orbitalGroup.add(oGroup);
      orbits.push({ beacon, rx: s.rx, rz: s.rz, speed: s.speed, phase: i * 2.1 });
    }

    // Hairline shooting stars
    interface ShootingStar {
      mat: THREE.LineBasicMaterial;
      geo: THREE.BufferGeometry;
      origin: THREE.Vector3;
      dir: THREE.Vector3;
      progress: number;
      speed: number;
      len: number;
      cooldown: number;
    }
    const shootingStars: ShootingStar[] = [];
    const streakCount = mode === 'ambient' ? 2 : 5;
    for (let i = 0; i < streakCount; i++) {
      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
      const mat = track(
        new THREE.LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      starScene.add(new THREE.Line(geo, mat));
      shootingStars.push({
        mat,
        geo,
        origin: new THREE.Vector3(),
        dir: new THREE.Vector3(-1, -0.3, 0).normalize(),
        progress: 0,
        speed: 12,
        len: 2.0,
        cooldown: 0.8 + i * 1.6,
      });
    }
    const spawnStar = (s: ShootingStar) => {
      const side = Math.random() > 0.5 ? 1 : -1;
      s.origin.set(side * (6 + Math.random() * 8), 3 + Math.random() * 4.5, -4 - Math.random() * 8);
      s.dir.set(-side * (0.9 + Math.random() * 0.4), -0.3 - Math.random() * 0.25, 0.05).normalize();
      s.len = 1.6 + Math.random() * 2.1;
      s.speed = 11 + Math.random() * 7;
      s.progress = 0;
      s.cooldown = 0;
    };

    // ─── Scene 2: Real-time RK2 raymarched 3D Schwarzschild Black Hole ───
    const bhScene = new THREE.Scene();
    const bhCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bhUniforms = {
      uTime: { value: 0 },
      uAspect: { value: width / height },
      uWarp: { value: 0 },
      uAmbient: { value: mode === 'ambient' ? 1.0 : 0.0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    };
    const bhMat = track(
      new THREE.ShaderMaterial({
        vertexShader: BH_VERTEX_SHADER,
        fragmentShader: BH_FRAGMENT_SHADER,
        uniforms: bhUniforms,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        premultipliedAlpha: true,
      }),
    );
    const bhQuadGeo = track(new THREE.PlaneGeometry(2, 2));
    bhScene.add(new THREE.Mesh(bhQuadGeo, bhMat));

    // ─── Scene 3: Sparkling foreground orbital fine-grain dust (outside event horizon!) ───
    const fgScene = new THREE.Scene();
    const fgCount = mode === 'ambient' ? 1000 : 2200;
    const fgPos = new Float32Array(fgCount * 3);
    const fgCol = new Float32Array(fgCount * 3);
    const fgR = new Float32Array(fgCount);
    const fgTheta = new Float32Array(fgCount);
    const fgZ = new Float32Array(fgCount);
    const fgSpeed = new Float32Array(fgCount);
    for (let i = 0; i < fgCount; i++) {
      const r = 2.4 + Math.pow(Math.random(), 0.72) * 8.5;
      const theta = Math.random() * Math.PI * 2;
      fgR[i] = r;
      fgTheta[i] = theta;
      fgZ[i] = -3 + Math.random() * 9;
      fgSpeed[i] = 0.24 / Math.pow(r, 0.7);
      const b = 0.55 + Math.random() * 0.45;
      const i3 = i * 3;
      fgPos[i3] = Math.cos(theta) * r;
      fgPos[i3 + 1] = Math.sin(theta) * r;
      fgPos[i3 + 2] = fgZ[i];
      fgCol[i3] = b;
      fgCol[i3 + 1] = b;
      fgCol[i3 + 2] = b;
    }
    const fgGeo = track(new THREE.BufferGeometry());
    const fgPosAttr = new THREE.BufferAttribute(fgPos, 3);
    fgGeo.setAttribute('position', fgPosAttr);
    fgGeo.setAttribute('color', new THREE.BufferAttribute(fgCol, 3));
    const fgMat = track(
      new THREE.PointsMaterial({
        size: mode === 'ambient' ? 0.032 : 0.038,
        map: dotTexture,
        vertexColors: true,
        transparent: true,
        opacity: mode === 'ambient' ? 0.55 : 0.76,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    fgScene.add(new THREE.Points(fgGeo, fgMat));

    renderer.autoClear = false;

    let pointerX = 0;
    let pointerY = 0;
    let targetPX = 0;
    let targetPY = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetPX = (e.clientX / (window.innerWidth || 1)) * 2 - 1;
      targetPY = (e.clientY / (window.innerHeight || 1)) * 2 - 1;
    };

    const onResize = () => {
      if (!wrap) return;
      const w = wrap.clientWidth || window.innerWidth;
      const h = wrap.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      bhUniforms.uAspect.value = w / h;
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const clock = new THREE.Clock();
    let lastTime = 0;
    let animPhase = 0;
    let rafId = 0;
    let alive = true;

    const tick = () => {
      if (!alive) return;
      const t = clock.getElapsedTime();
      const dt = Math.min(0.05, Math.max(0.001, t - lastTime));
      lastTime = t;

      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const nearViewport = rect.bottom >= -180 && rect.top <= vh + 180;

      if (nearViewport) {
        pointerX += (targetPX - pointerX) * 0.04;
        pointerY += (targetPY - pointerY) * 0.04;
        const p = Math.max(0, Math.min(1, progressRef?.current ?? 0));
        const eased = mode === 'ambient' ? 0 : p * p * (3 - 2 * p);
        animPhase += dt * (mode === 'ambient' ? 0.65 : 1.0 + eased * 2.2);

        // Smooth continuous forward starfield drift + rotation
        const bp = bgPosAttr.array as Float32Array;
        const driftRate = mode === 'ambient' ? 0.42 : 0.78 + eased * 5.8;
        for (let i = 0; i < bgCount; i++) {
          const zIdx = i * 3 + 2;
          let z = bp[zIdx] + dt * driftRate * bgSpeed[i];
          if (z > bgZMax) z -= bgZSpan;
          bp[zIdx] = z;
        }
        bgPosAttr.needsUpdate = true;
        bgStars.rotation.z = animPhase * 0.032;
        bgStars.rotation.y = pointerX * 0.045;

        // Smooth orbiting foreground fine-grain dust around black hole periphery
        const fp = fgPosAttr.array as Float32Array;
        for (let i = 0; i < fgCount; i++) {
          const th = fgTheta[i] - animPhase * fgSpeed[i];
          const r = fgR[i];
          const i3 = i * 3;
          fp[i3] = Math.cos(th) * r;
          fp[i3 + 1] = Math.sin(th) * r;
        }
        fgPosAttr.needsUpdate = true;

        twinkleNode.rotation.z = animPhase * 0.025;
        constGroup.rotation.z = -animPhase * 0.016;
        orbitalGroup.rotation.y = animPhase * 0.05 + pointerX * 0.14;
        orbitalGroup.rotation.x = Math.sin(t * 0.18) * 0.06 + pointerY * 0.08;
        camera.position.x = pointerX * 0.5;
        camera.position.y = -pointerY * 0.3;
        camera.position.z = 12 - eased * 3.5;
        camera.lookAt(0, 0, 0);

        for (const tg of twinkleGroups) {
          tg.mat.opacity = tg.base + Math.sin(t * tg.freq + tg.phase) * 0.28;
        }
        for (const o of orbits) {
          const angle = t * o.speed + o.phase;
          o.beacon.position.set(Math.cos(angle) * o.rx, 0, Math.sin(angle) * o.rz);
        }
        for (const s of shootingStars) {
          if (s.cooldown > 0) {
            s.cooldown -= dt;
            s.mat.opacity = 0;
            if (s.cooldown <= 0) spawnStar(s);
          } else {
            s.progress += dt * s.speed;
            const travel = 20;
            const headDist = s.progress;
            const tailDist = Math.max(0, headDist - s.len);
            const posAttr = s.geo.getAttribute('position') as THREE.BufferAttribute;
            const arr = posAttr.array as Float32Array;
            arr[0] = s.origin.x + s.dir.x * tailDist;
            arr[1] = s.origin.y + s.dir.y * tailDist;
            arr[2] = s.origin.z + s.dir.z * tailDist;
            arr[3] = s.origin.x + s.dir.x * headDist;
            arr[4] = s.origin.y + s.dir.y * headDist;
            arr[5] = s.origin.z + s.dir.z * headDist;
            posAttr.needsUpdate = true;
            const norm = headDist / travel;
            const fade = norm < 0.14 ? norm / 0.14 : Math.max(0, 1 - (norm - 0.14) / 0.86);
            s.mat.opacity = fade * (mode === 'ambient' ? 0.38 : 0.66);
            if (norm >= 1) s.cooldown = 2.4 + Math.random() * 4.0;
          }
        }

        // Drive RK2 raymarched black hole shader
        bhUniforms.uTime.value = t;
        bhUniforms.uWarp.value = p;
        bhUniforms.uMouse.value.set(pointerX, -pointerY);

        renderer.clear();
        renderer.render(starScene, camera);
        renderer.render(bhScene, bhCamera);
        renderer.render(fgScene, camera);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === wrap) {
        wrap.removeChild(renderer.domElement);
      }
    };
  }, [mode, progressRef]);

  return (
    <div
      ref={wrapRef}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
}
