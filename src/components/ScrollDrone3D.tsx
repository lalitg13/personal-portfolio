import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Keyframe {
  p: number; // normalized scroll progress 0..1
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
  explode: number; // 0 = assembled, 1 = canopy & Pixhawk lifted
  lidar: number; // 0 = off, 1 = wireframe scan cone & ping rings active
  opacity: number;
}

/**
 * Full-viewport 3D scroll flight path across Lalit's alternating dark/light portfolio.
 * World frustum at z = 0 (1440x900, fov = 35, cam z = 7.6): ~[-3.83, +3.83] x [-2.40, +2.40].
 */
const KEYFRAMES: Keyframe[] = [
  // Hero (#050505): hovers subtly in the open upper-right sky clear of the black hole headline
  { p: 0.0, x: 2.35, y: 1.38, z: -0.6, rx: 0.32, ry: -0.65, rz: 0.04, scale: 0.36, explode: 0.0, lidar: 0.0, opacity: 0.0 },
  // Selected Works top (#FFFFFF): sweeps into lower-right corner beside Card (01)
  { p: 0.14, x: 2.75, y: -1.35, z: 0.15, rx: 0.28, ry: 0.65, rz: -0.06, scale: 0.48, explode: 0.0, lidar: 0.0, opacity: 0.94 },
  // Selected Works (02)-(03): climbs smoothly across upper-right margin
  { p: 0.27, x: 2.68, y: 1.28, z: 0.2, rx: 0.42, ry: -1.65, rz: 0.05, scale: 0.46, explode: 0.35, lidar: 0.0, opacity: 0.92 },
  // Selected Works (04) -> Research: arcs diagonally down across bottom-left
  { p: 0.39, x: -2.65, y: -1.32, z: 0.25, rx: 0.26, ry: -2.4, rz: -0.06, scale: 0.48, explode: 0.92, lidar: 0.0, opacity: 0.92 },
  // Internships & Labs (#050505): hovers cleanly in open left/upper space with Pixhawk revealed
  { p: 0.51, x: -2.72, y: 1.24, z: 0.2, rx: 0.48, ry: -0.65, rz: 0.05, scale: 0.46, explode: 0.85, lidar: 0.25, opacity: 0.92 },
  // Capabilities (#050505): cruises right margin pulsing wireframe TF-Luna LiDAR scan cone!
  { p: 0.62, x: 2.72, y: 0.25, z: 0.3, rx: -0.08, ry: 1.15, rz: 0.04, scale: 0.48, explode: 0.08, lidar: 1.0, opacity: 0.94 },
  // Credentials & FAQ (#050505): glides across lower-left with subtle LiDAR ping
  { p: 0.72, x: -2.55, y: -1.18, z: 0.2, rx: 0.34, ry: 2.45, rz: -0.06, scale: 0.46, explode: 0.0, lidar: 0.45, opacity: 0.9 },
  // Photography (#FFFFFF): recedes gently out of the way of the 3D gallery
  { p: 0.84, x: 2.8, y: 1.35, z: -1.4, rx: 0.22, ry: 3.4, rz: 0.04, scale: 0.36, explode: 0.0, lidar: 0.0, opacity: 0.0 },
  // Exit Vortex -> Footer: stays hidden so InteractiveFooterPiece owns the finale
  { p: 1.0, x: 2.4, y: 0.9, z: -2.4, rx: 0.14, ry: 4.1, rz: 0.05, scale: 0.34, explode: 0.0, lidar: 0.0, opacity: 0.0 },
];

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function sampleKeyframes(p: number): Keyframe {
  const clamped = Math.max(0, Math.min(1, p));
  let a = KEYFRAMES[0];
  let b = KEYFRAMES[KEYFRAMES.length - 1];

  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (clamped >= KEYFRAMES[i].p && clamped <= KEYFRAMES[i + 1].p) {
      a = KEYFRAMES[i];
      b = KEYFRAMES[i + 1];
      break;
    }
  }

  const span = b.p - a.p || 1;
  const t = smoothstep((clamped - a.p) / span);
  const mix = (x: number, y: number) => x + (y - x) * t;

  return {
    p: clamped,
    x: mix(a.x, b.x),
    y: mix(a.y, b.y),
    z: mix(a.z, b.z),
    rx: mix(a.rx, b.rx),
    ry: mix(a.ry, b.ry),
    rz: mix(a.rz, b.rz),
    scale: mix(a.scale, b.scale),
    explode: mix(a.explode, b.explode),
    lidar: mix(a.lidar, b.lidar),
    opacity: mix(a.opacity, b.opacity),
  };
}

function createOctagonPlate(radius: number, thickness: number, bevel = 0.025) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2);
  geo.center();
  return geo;
}

function createBladeGeometry(length: number, width: number) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -width * 0.25);
  shape.quadraticCurveTo(length * 0.42, -width * 0.62, length, -width * 0.14);
  shape.quadraticCurveTo(length * 1.05, 0, length, width * 0.14);
  shape.quadraticCurveTo(length * 0.46, width * 0.48, 0, width * 0.22);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.004,
    bevelSegments: 1,
  });
  geo.rotateX(Math.PI / 2);
  return geo;
}

interface ScrollDrone3DProps {
  currentPath: string;
}

/**
 * Full-viewport fixed WebGL 3D CAD showcase of Lalit's Waterproof LiDAR Flood-Detection Drone.
 * Restores the original smooth keyframed full-screen flight experience:
 * - Sculpted curved airfoil propeller blades spinning at high speed (velocity-reactive)
 * - Opens its sealed canopy mid-scroll to reveal the internal Pixhawk flight controller stack
 * - Pulses its wireframe TF-Luna LiDAR scan cone & expanding water-level ping rings
 * - Smoothly adapts monochrome CAD wireframe contrast between #050505 dark & #FFFFFF light bands
 * - Softly ghosts over dense text blocks and fades cleanly over Hero, Photography & Footer
 */
export function ScrollDrone3D({ currentPath }: ScrollDrone3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef(currentPath);
  pathRef.current = currentPath;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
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

    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 720;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 80);
    camera.position.set(0, 0.15, 7.6);

    // Three-point monochrome studio lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xd4d4d8, 0.8);
    fillLight.position.set(-6, 2, 4);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xa1a1aa, 0.9);
    rimLight.position.set(0, -4, -6);
    scene.add(rimLight);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(obj: T): T => {
      disposables.push(obj);
      return obj;
    };

    const bodyMat = track(
      new THREE.MeshStandardMaterial({ color: 0x161618, metalness: 0.62, roughness: 0.36 }),
    );
    const carbonMat = track(
      new THREE.MeshStandardMaterial({ color: 0x0f0f11, metalness: 0.5, roughness: 0.44 }),
    );
    const metalMat = track(
      new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.72, roughness: 0.28 }),
    );
    const glassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.9,
        roughness: 0.12,
        transparent: true,
        opacity: 0.52,
      }),
    );

    const edgeMainMat = track(
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.62 }),
    );
    const edgeSoftMat = track(
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.34 }),
    );
    const ringMat = track(
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.24 }),
    );
    const coneMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        wireframe: true,
        depthWrite: false,
      }),
    );

    const addCadEdges = (
      mesh: THREE.Mesh,
      mat: THREE.LineBasicMaterial = edgeMainMat,
      threshold = 22,
    ) => {
      const edges = track(new THREE.EdgesGeometry(mesh.geometry, threshold));
      mesh.add(new THREE.LineSegments(edges, mat));
    };

    const droneRoot = new THREE.Group();
    scene.add(droneRoot);

    // 1. Octagonal Chassis + Seal Gasket + Upper Deck + Standoffs
    const lowerPlate = new THREE.Mesh(
      track(createOctagonPlate(0.68, 0.08, 0.022)),
      bodyMat,
    );
    lowerPlate.position.y = -0.14;
    addCadEdges(lowerPlate, edgeMainMat, 18);
    droneRoot.add(lowerPlate);

    const gasket = new THREE.Mesh(
      track(createOctagonPlate(0.705, 0.032, 0.01)),
      metalMat,
    );
    gasket.position.y = -0.06;
    addCadEdges(gasket, edgeSoftMat, 22);
    droneRoot.add(gasket);

    const upperDeck = new THREE.Mesh(
      track(createOctagonPlate(0.64, 0.065, 0.02)),
      bodyMat,
    );
    upperDeck.position.y = 0.05;
    addCadEdges(upperDeck, edgeMainMat, 18);
    droneRoot.add(upperDeck);

    const standoffGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 6));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const post = new THREE.Mesh(standoffGeo, metalMat);
      post.position.set(Math.cos(a) * 0.48, -0.045, Math.sin(a) * 0.48);
      addCadEdges(post, edgeSoftMat, 28);
      droneRoot.add(post);
    }

    // 2. Explodable Pixhawk Flight Controller Stack
    const avionicsGroup = new THREE.Group();
    droneRoot.add(avionicsGroup);

    const pcb = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.028, 0.36)), metalMat);
    pcb.position.y = 0.13;
    addCadEdges(pcb, edgeMainMat, 18);
    avionicsGroup.add(pcb);

    const pixhawk = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.075, 0.2)), bodyMat);
    pixhawk.position.y = 0.185;
    addCadEdges(pixhawk, edgeMainMat, 18);
    avionicsGroup.add(pixhawk);

    const pinGeo = track(new THREE.BoxGeometry(0.018, 0.032, 0.018));
    for (let i = -3; i <= 3; i++) {
      const pinL = new THREE.Mesh(pinGeo, metalMat);
      pinL.position.set(i * 0.045, 0.158, 0.145);
      avionicsGroup.add(pinL);
      const pinR = new THREE.Mesh(pinGeo, metalMat);
      pinR.position.set(i * 0.045, 0.158, -0.145);
      avionicsGroup.add(pinR);
    }

    // 3. Explodable Waterproof Canopy Dome + GPS Mast
    const canopyGroup = new THREE.Group();
    droneRoot.add(canopyGroup);

    const canopy = new THREE.Mesh(
      track(createOctagonPlate(0.56, 0.16, 0.045)),
      bodyMat,
    );
    canopy.position.y = 0.18;
    addCadEdges(canopy, edgeMainMat, 16);
    canopyGroup.add(canopy);

    const ridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.045, 0.14)), metalMat);
    ridge.position.y = 0.295;
    addCadEdges(ridge, edgeSoftMat, 20);
    canopyGroup.add(ridge);

    const mast = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.016, 0.02, 0.28, 12)),
      carbonMat,
    );
    mast.position.set(-0.22, 0.42, 0);
    addCadEdges(mast, edgeSoftMat, 30);
    canopyGroup.add(mast);

    const gpsPuck = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.14, 0.15, 0.045, 24)),
      bodyMat,
    );
    gpsPuck.position.set(-0.22, 0.56, 0);
    addCadEdges(gpsPuck, edgeMainMat, 22);
    canopyGroup.add(gpsPuck);

    const gpsRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.1, 0.006, 6, 32)),
      ringMat,
    );
    gpsRing.rotation.x = Math.PI / 2;
    gpsRing.position.set(-0.22, 0.588, 0);
    canopyGroup.add(gpsRing);

    // 4. Front ESP32-CAM Telemetry Module
    const camHousing = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.24, 0.17, 0.22)),
      bodyMat,
    );
    camHousing.position.set(0.66, -0.02, 0);
    addCadEdges(camHousing, edgeMainMat, 18);
    droneRoot.add(camHousing);

    const camBarrel = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.068, 0.082, 0.09, 24)),
      carbonMat,
    );
    camBarrel.rotation.z = Math.PI / 2;
    camBarrel.position.set(0.81, -0.02, 0);
    addCadEdges(camBarrel, edgeMainMat, 24);
    droneRoot.add(camBarrel);

    const camGlass = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.052, 0.052, 0.018, 24)),
      glassMat,
    );
    camGlass.rotation.z = Math.PI / 2;
    camGlass.position.set(0.858, -0.02, 0);
    droneRoot.add(camGlass);

    // 5. Under-Chassis TF-Luna LiDAR Sensor Pod + Wireframe Scan Cone & Ping Rings
    const lidarGroup = new THREE.Group();
    lidarGroup.position.set(0.18, -0.27, 0);
    droneRoot.add(lidarGroup);

    const lidarMount = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.15, 0.165, 0.14, 24)),
      bodyMat,
    );
    addCadEdges(lidarMount, edgeMainMat, 22);
    lidarGroup.add(lidarMount);

    const lidarLens = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.105, 0.105, 0.028, 24)),
      glassMat,
    );
    lidarLens.position.y = -0.075;
    lidarGroup.add(lidarLens);

    const scanCone = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.92, 1.85, 28, 1, true)),
      coneMat,
    );
    scanCone.position.y = -1.0;
    lidarGroup.add(scanCone);

    const pingRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }[] = [];
    for (let i = 0; i < 3; i++) {
      const rMat = track(
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.0,
          depthWrite: false,
        }),
      );
      const ring = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.28 + i * 0.22, 0.006, 6, 48)),
        rMat,
      );
      ring.rotation.x = Math.PI / 2;
      ring.userData = { phase: i * 0.33 };
      lidarGroup.add(ring);
      pingRings.push({ mesh: ring, mat: rMat });
    }

    // 6. Four X-Frame Arms, Brushless Motors & Sculpted Curved Airfoil Propellers
    const propellers: THREE.Group[] = [];
    const armGeo = track(new THREE.BoxGeometry(1.42, 0.065, 0.12));
    const motorBaseGeo = track(new THREE.CylinderGeometry(0.16, 0.18, 0.06, 20));
    const motorBellGeo = track(new THREE.CylinderGeometry(0.135, 0.135, 0.13, 20));
    const hubGeo = track(new THREE.CylinderGeometry(0.052, 0.052, 0.045, 16));
    const bladeGeo = track(createBladeGeometry(0.72, 0.14));
    const guardGeo = track(new THREE.TorusGeometry(0.78, 0.011, 6, 42));

    [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75].forEach((a, idx) => {
      const armPivot = new THREE.Group();
      armPivot.rotation.y = a;

      const arm = new THREE.Mesh(armGeo, carbonMat);
      arm.position.set(1.02, -0.02, 0);
      addCadEdges(arm, edgeMainMat, 22);
      armPivot.add(arm);

      const motorBase = new THREE.Mesh(motorBaseGeo, bodyMat);
      motorBase.position.set(1.62, 0.01, 0);
      addCadEdges(motorBase, edgeSoftMat, 24);
      armPivot.add(motorBase);

      const motorBell = new THREE.Mesh(motorBellGeo, metalMat);
      motorBell.position.set(1.62, 0.085, 0);
      addCadEdges(motorBell, edgeSoftMat, 24);
      armPivot.add(motorBell);

      const guard = new THREE.Mesh(guardGeo, ringMat);
      guard.rotation.x = Math.PI / 2;
      guard.position.set(1.62, 0.16, 0);
      armPivot.add(guard);

      const prop = new THREE.Group();
      prop.position.set(1.62, 0.155, 0);
      prop.userData = { dir: idx % 2 === 0 ? 1 : -1 };

      const hub = new THREE.Mesh(hubGeo, bodyMat);
      prop.add(hub);

      const b1 = new THREE.Mesh(bladeGeo, bodyMat);
      b1.rotation.y = 0;
      addCadEdges(b1, edgeMainMat, 22);
      prop.add(b1);

      const b2 = new THREE.Mesh(bladeGeo, bodyMat);
      b2.rotation.y = Math.PI;
      addCadEdges(b2, edgeMainMat, 22);
      prop.add(b2);

      armPivot.add(prop);
      droneRoot.add(armPivot);
      propellers.push(prop);
    });

    const onResize = () => {
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const darkEdge = new THREE.Color(0xffffff);
    const lightEdge = new THREE.Color(0x0a0a0a);
    const darkMetal = new THREE.Color(0xd4d4d8);
    const lightMetal = new THREE.Color(0x3f3f46);
    const curEdge = darkEdge.clone();
    const curMetal = darkMetal.clone();

    const clock = new THREE.Clock();
    let cur = sampleKeyframes(0);
    let prevScrollY = window.scrollY;
    let smoothVel = 0;
    let curOpacity = 0;
    let lastOverlapCheck = 0;
    let overlappingText = false;
    let rafId = 0;
    let alive = true;

    const tick = () => {
      if (!alive) return;
      const t = clock.getElapsedTime();
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;

      if (vw < 1024) {
        container.style.opacity = '0';
        rafId = requestAnimationFrame(tick);
        return;
      }

      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const progress = Math.max(0, Math.min(1, scrollY / maxScroll));

      const rawVel = scrollY - prevScrollY;
      prevScrollY = scrollY;
      smoothVel += (rawVel - smoothVel) * 0.14;
      const absVel = Math.min(1, Math.abs(smoothVel) / 40);

      const target = sampleKeyframes(progress);
      const damp = 0.085;
      cur.x += (target.x - cur.x) * damp;
      cur.y += (target.y - cur.y) * damp;
      cur.z += (target.z - cur.z) * damp;
      cur.rx += (target.rx - cur.rx) * damp;
      cur.ry += (target.ry - cur.ry) * damp;
      cur.rz += (target.rz - cur.rz) * damp;
      cur.scale += (target.scale - cur.scale) * damp;
      cur.explode += (target.explode - cur.explode) * damp;
      cur.lidar += (target.lidar - cur.lidar) * damp;

      let targetOp = target.opacity;
      const isAbout = pathRef.current === '/' || pathRef.current === '/about';

      if (isAbout && scrollY < vh * 0.72) targetOp = 0;
      const photoEl = document.getElementById('photography');
      if (photoEl) {
        const pr = photoEl.getBoundingClientRect();
        if (pr.top < vh * 0.85 && pr.bottom > vh * 0.15) targetOp = 0;
      }
      const footerEl = document.querySelector('footer');
      if (footerEl && footerEl.getBoundingClientRect().top < vh * 0.92) targetOp = 0;

      // Project drone center into screen space for theme adaptation & text-overlap ghosting
      const proj = new THREE.Vector3(cur.x, cur.y, cur.z).project(camera);
      const screenX = (proj.x * 0.5 + 0.5) * vw;
      const screenY = (-proj.y * 0.5 + 0.5) * vh;

      if (targetOp > 0 && t - lastOverlapCheck > 0.12) {
        lastOverlapCheck = t;
        let hit = false;
        for (const ox of [-52, 0, 52]) {
          for (const oy of [-30, 0, 30]) {
            const el = document.elementFromPoint(
              Math.max(0, Math.min(vw - 1, screenX + ox)),
              Math.max(0, Math.min(vh - 1, screenY + oy)),
            );
            if (!el) continue;
            const tag = el.tagName;
            if (
              tag === 'P' ||
              tag === 'H1' ||
              tag === 'H2' ||
              tag === 'H3' ||
              tag === 'LI' ||
              tag === 'A' ||
              tag === 'BUTTON' ||
              tag === 'SPAN'
            ) {
              hit = true;
              break;
            }
          }
          if (hit) break;
        }
        overlappingText = hit;
      }

      if (targetOp > 0 && overlappingText) targetOp = 0.28;
      curOpacity += (targetOp - curOpacity) * 0.1;

      container.style.opacity = curOpacity.toFixed(3);

      if (curOpacity > 0.015) {
        let onLight = false;
        const sections = document.querySelectorAll<HTMLElement>('[data-theme]');
        for (const s of sections) {
          const r = s.getBoundingClientRect();
          if (r.top <= screenY && r.bottom >= screenY) {
            onLight = s.getAttribute('data-theme') === 'light';
            break;
          }
        }

        curEdge.lerp(onLight ? lightEdge : darkEdge, 0.12);
        curMetal.lerp(onLight ? lightMetal : darkMetal, 0.12);
        edgeMainMat.color.copy(curEdge);
        edgeMainMat.opacity = onLight ? 0.62 : 0.72;
        edgeSoftMat.color.copy(curEdge);
        edgeSoftMat.opacity = onLight ? 0.34 : 0.42;
        metalMat.color.copy(curMetal);
        ringMat.color.copy(curEdge);
        ringMat.opacity = onLight ? 0.22 : 0.26;
        coneMat.color.copy(curEdge);

        // Apply smooth flight pose + hover bob + dynamic scroll banking
        const bob = Math.sin(t * 1.55) * 0.065;
        droneRoot.position.set(cur.x, cur.y + bob, cur.z);
        droneRoot.rotation.set(
          cur.rx + (target.y - cur.y) * 0.14,
          cur.ry + Math.sin(t * 0.55) * 0.08 + t * 0.08,
          cur.rz - (target.x - cur.x) * 0.1,
        );
        droneRoot.scale.setScalar(cur.scale);

        // Canopy & Pixhawk explode reveal mid-scroll
        canopyGroup.position.y = cur.explode * 0.72;
        avionicsGroup.position.y = cur.explode * 0.22;

        // LiDAR wireframe scan cone & expanding ping rings
        coneMat.opacity = cur.lidar * 0.1;
        scanCone.visible = cur.lidar > 0.02;
        scanCone.rotation.y = t * 0.35;
        pingRings.forEach(({ mesh, mat }) => {
          const cycle = (t * 0.55 + (mesh.userData.phase as number)) % 1;
          mesh.visible = cur.lidar > 0.02;
          mesh.position.y = -0.18 - cycle * 1.6;
          mesh.scale.setScalar(0.55 + cycle * 1.3);
          mat.color.copy(curEdge);
          mat.opacity = cur.lidar * (1 - cycle) * 0.34;
        });

        // Sculpted curved airfoil propeller spin (accelerates when scrolling fast!)
        const rpm = 0.26 + absVel * 0.34;
        for (const p of propellers) {
          p.rotation.y += rpm * (p.userData.dir as number);
        }

        renderer.render(scene, camera);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-[35] hidden lg:block"
      style={{ opacity: 0 }}
      aria-hidden="true"
    />
  );
}
