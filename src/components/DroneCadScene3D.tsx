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
  explode: number; // 0 = assembled, 1 = canopy & PCB lifted
  lidar: number; // 0 = off, 1 = downward scan cone active
  opacity: number;
}

/**
 * Carefully plotted flight path keeping the CAD drone inside open negative space
 * on every band so it flies gracefully around the site without covering copy.
 * World frustum at z=0 (1440x900, fov=35, cam z=7.6): ~[-3.83, +3.83] x [-2.40, +2.40].
 */
const KEYFRAMES: Keyframe[] = [
  // Hero (#141414): hovers symmetrically in the open space above "Electrical & Computer"
  { p: 0.0, x: 0.0, y: 1.48, z: -0.6, rx: 0.34, ry: -0.52, rz: 0.03, scale: 0.44, explode: 0.0, lidar: 0.0, opacity: 0.9 },
  // Bio Band (#4A7065): glides into open lower-left breathing space beneath the intro blurb
  { p: 0.17, x: -2.18, y: -1.18, z: 0.15, rx: 0.28, ry: 0.72, rz: -0.06, scale: 0.54, explode: 0.0, lidar: 0.0, opacity: 0.92 },
  // Experiences (#141414): arcs into open upper-right sky beside "EXPERIENCES" & lifts canopy
  { p: 0.35, x: 2.15, y: 1.32, z: 0.25, rx: 0.5, ry: -2.2, rz: 0.05, scale: 0.5, explode: 0.92, lidar: 0.0, opacity: 0.94 },
  // Metrics (#141414): hovers cleanly in open bottom-right space below the 2x2 metrics grid with LiDAR scan cone
  { p: 0.54, x: 1.85, y: -1.42, z: 0.3, rx: -0.1, ry: -0.55, rz: 0.04, scale: 0.48, explode: 0.08, lidar: 1.0, opacity: 0.94 },
  // Awards (#141414): centered inside the completely empty left third, fully unclipped
  { p: 0.72, x: -2.02, y: 0.05, z: 0.15, rx: 0.98, ry: 2.28, rz: -0.08, scale: 0.56, explode: 0.0, lidar: 0.18, opacity: 0.94 },
  // Skills (#141414): glides cleanly along open lower-right margin toward the lake
  { p: 0.85, x: 2.15, y: -1.42, z: -0.15, rx: 0.34, ry: 3.32, rz: 0.06, scale: 0.46, explode: 0.0, lidar: 0.0, opacity: 0.85 },
  // CTA Banner: signature hover cleanly inside the right misty lake beside "Let's work together!"
  { p: 0.94, x: 1.62, y: 0.16, z: -0.35, rx: 0.16, ry: 3.88, rz: -0.04, scale: 0.56, explode: 0.0, lidar: 0.0, opacity: 0.92 },
  // Terracotta Footer: gracefully recedes into the twilight horizon
  { p: 1.0, x: 2.2, y: 0.72, z: -2.4, rx: 0.12, ry: 4.2, rz: 0.06, scale: 0.38, explode: 0.0, lidar: 0.0, opacity: 0.0 },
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

/**
 * Full-page fixed WebGL CAD showcase of Lalit's Waterproof LiDAR Flood-Detection Drone.
 * Flies smoothly through open negative space with dynamic banking physics, stays
 * behind all readable text/images (`z-[5]` vs `z-20`), opens its canopy to expose the
 * Pixhawk stack, and pulses its TF-Luna LiDAR scan cone as you scroll.
 */
export function DroneCadScene3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const hudTextRef = useRef<HTMLSpanElement>(null);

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

    // Three-point CAD studio lighting
    scene.add(new THREE.AmbientLight(0xf2f2f0, 0.55));
    const keyLight = new THREE.DirectionalLight(0xf2f2f0, 1.4);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x7fb0a2, 0.76);
    fillLight.position.set(-6, 2, 4);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xb87a5b, 0.88);
    rimLight.position.set(0, -4, -6);
    scene.add(rimLight);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(obj: T): T => {
      disposables.push(obj);
      return obj;
    };

    const bodyMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1d2022, metalness: 0.62, roughness: 0.4 }),
    );
    const carbonMat = track(
      new THREE.MeshStandardMaterial({ color: 0x16181a, metalness: 0.5, roughness: 0.46 }),
    );
    const slateMat = track(
      new THREE.MeshStandardMaterial({ color: 0x3f6459, metalness: 0.38, roughness: 0.45 }),
    );
    const copperMat = track(
      new THREE.MeshStandardMaterial({ color: 0xa66b4f, metalness: 0.78, roughness: 0.32 }),
    );
    const lensMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x7cb0a1,
        metalness: 0.85,
        roughness: 0.14,
        transparent: true,
        opacity: 0.9,
      }),
    );

    const edgeIvoryMat = track(
      new THREE.LineBasicMaterial({ color: 0xf2f2f0, transparent: true, opacity: 0.5 }),
    );
    const edgeIvorySoftMat = track(
      new THREE.LineBasicMaterial({ color: 0xf2f2f0, transparent: true, opacity: 0.25 }),
    );
    const edgeSageMat = track(
      new THREE.LineBasicMaterial({ color: 0x8bbcac, transparent: true, opacity: 0.6 }),
    );

    const addCadEdges = (
      mesh: THREE.Mesh,
      mat: THREE.LineBasicMaterial = edgeIvoryMat,
      threshold = 22,
    ) => {
      const edges = track(new THREE.EdgesGeometry(mesh.geometry, threshold));
      mesh.add(new THREE.LineSegments(edges, mat));
    };

    const droneRoot = new THREE.Group();
    scene.add(droneRoot);

    // 1. Chassis + Waterproof Seal Gasket + Standoffs
    const lowerPlate = new THREE.Mesh(
      track(createOctagonPlate(0.68, 0.08, 0.022)),
      bodyMat,
    );
    lowerPlate.position.y = -0.14;
    addCadEdges(lowerPlate, edgeIvoryMat, 18);
    droneRoot.add(lowerPlate);

    const gasket = new THREE.Mesh(
      track(createOctagonPlate(0.705, 0.032, 0.01)),
      slateMat,
    );
    gasket.position.y = -0.06;
    addCadEdges(gasket, edgeSageMat, 22);
    droneRoot.add(gasket);

    const upperDeck = new THREE.Mesh(
      track(createOctagonPlate(0.64, 0.065, 0.02)),
      bodyMat,
    );
    upperDeck.position.y = 0.05;
    addCadEdges(upperDeck, edgeIvoryMat, 18);
    droneRoot.add(upperDeck);

    const standoffGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 6));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const post = new THREE.Mesh(standoffGeo, copperMat);
      post.position.set(Math.cos(a) * 0.48, -0.045, Math.sin(a) * 0.48);
      addCadEdges(post, edgeIvorySoftMat, 28);
      droneRoot.add(post);
    }

    // 2. Explodable Pixhawk Flight Controller Stack
    const avionicsGroup = new THREE.Group();
    droneRoot.add(avionicsGroup);

    const pcb = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.028, 0.36)), slateMat);
    pcb.position.y = 0.13;
    addCadEdges(pcb, edgeSageMat, 18);
    avionicsGroup.add(pcb);

    const pixhawk = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.075, 0.2)), bodyMat);
    pixhawk.position.y = 0.185;
    addCadEdges(pixhawk, edgeIvoryMat, 18);
    avionicsGroup.add(pixhawk);

    const pinGeo = track(new THREE.BoxGeometry(0.018, 0.032, 0.018));
    for (let i = -3; i <= 3; i++) {
      const pinL = new THREE.Mesh(pinGeo, copperMat);
      pinL.position.set(i * 0.045, 0.158, 0.145);
      avionicsGroup.add(pinL);
      const pinR = new THREE.Mesh(pinGeo, copperMat);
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
    addCadEdges(canopy, edgeIvoryMat, 16);
    canopyGroup.add(canopy);

    const ridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.045, 0.14)), slateMat);
    ridge.position.y = 0.295;
    addCadEdges(ridge, edgeSageMat, 20);
    canopyGroup.add(ridge);

    const mast = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.016, 0.02, 0.28, 12)),
      carbonMat,
    );
    mast.position.set(-0.22, 0.42, 0);
    addCadEdges(mast, edgeIvorySoftMat, 30);
    canopyGroup.add(mast);

    const gpsPuck = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.14, 0.15, 0.045, 24)),
      bodyMat,
    );
    gpsPuck.position.set(-0.22, 0.56, 0);
    addCadEdges(gpsPuck, edgeIvoryMat, 22);
    canopyGroup.add(gpsPuck);

    const gpsRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.1, 0.006, 6, 32)),
      track(
        new THREE.MeshBasicMaterial({ color: 0xa66b4f, transparent: true, opacity: 0.78 }),
      ),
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
    addCadEdges(camHousing, edgeIvoryMat, 18);
    droneRoot.add(camHousing);

    const camBarrel = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.068, 0.082, 0.09, 24)),
      carbonMat,
    );
    camBarrel.rotation.z = Math.PI / 2;
    camBarrel.position.set(0.81, -0.02, 0);
    addCadEdges(camBarrel, edgeIvoryMat, 24);
    droneRoot.add(camBarrel);

    const camGlass = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.052, 0.052, 0.018, 24)),
      lensMat,
    );
    camGlass.rotation.z = Math.PI / 2;
    camGlass.position.set(0.858, -0.02, 0);
    droneRoot.add(camGlass);

    const led = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.018, 12, 12)),
      track(new THREE.MeshBasicMaterial({ color: 0x9fd0c1 })),
    );
    led.position.set(0.78, 0.035, 0.07);
    droneRoot.add(led);

    // 5. Under-Chassis TF-Luna LiDAR Sensor Pod + Scan Cone
    const lidarGroup = new THREE.Group();
    lidarGroup.position.set(0.18, -0.27, 0);
    droneRoot.add(lidarGroup);

    const lidarMount = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.15, 0.165, 0.14, 24)),
      bodyMat,
    );
    addCadEdges(lidarMount, edgeIvoryMat, 22);
    lidarGroup.add(lidarMount);

    const lidarLens = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.105, 0.105, 0.028, 24)),
      lensMat,
    );
    lidarLens.position.y = -0.075;
    lidarGroup.add(lidarLens);

    const lidarCollar = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.125, 0.008, 6, 32)),
      track(
        new THREE.MeshBasicMaterial({ color: 0x7cb0a1, transparent: true, opacity: 0.72 }),
      ),
    );
    lidarCollar.rotation.x = Math.PI / 2;
    lidarCollar.position.y = -0.072;
    lidarGroup.add(lidarCollar);

    const coneMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x6fa394,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        wireframe: true,
        depthWrite: false,
      }),
    );
    const scanCone = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.92, 1.85, 32, 1, true)),
      coneMat,
    );
    scanCone.position.y = -1.0;
    lidarGroup.add(scanCone);

    const pingRings: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.28 + i * 0.22, 0.006, 6, 48)),
        track(
          new THREE.MeshBasicMaterial({
            color: 0x9fd0c1,
            transparent: true,
            opacity: 0.25,
            depthWrite: false,
          }),
        ),
      );
      ring.rotation.x = Math.PI / 2;
      ring.userData = { phase: i * 0.33 };
      lidarGroup.add(ring);
      pingRings.push(ring);
    }

    // 6. Four X-Frame Arms, Brushless Motors & Spinning Propellers
    const armAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
    const armGeo = track(new THREE.BoxGeometry(1.48, 0.068, 0.13));
    const clampGeo = track(new THREE.BoxGeometry(0.24, 0.095, 0.2));
    const motorBaseGeo = track(new THREE.CylinderGeometry(0.16, 0.17, 0.11, 20));
    const motorBellGeo = track(new THREE.CylinderGeometry(0.145, 0.145, 0.09, 20));
    const coilBandGeo = track(new THREE.TorusGeometry(0.15, 0.014, 8, 24));
    const propHubGeo = track(new THREE.CylinderGeometry(0.058, 0.068, 0.055, 16));
    const bladeGeo = track(createBladeGeometry(0.76, 0.115));
    const guardGeo = track(new THREE.TorusGeometry(0.84, 0.01, 6, 48));

    const propellers: THREE.Group[] = [];

    armAngles.forEach((angle, idx) => {
      const armGroup = new THREE.Group();
      armGroup.rotation.y = angle;
      droneRoot.add(armGroup);

      const arm = new THREE.Mesh(armGeo, carbonMat);
      arm.position.set(0.93, -0.02, 0);
      addCadEdges(arm, edgeIvoryMat, 18);
      armGroup.add(arm);

      const clamp = new THREE.Mesh(clampGeo, slateMat);
      clamp.position.set(0.66, -0.02, 0);
      addCadEdges(clamp, edgeSageMat, 20);
      armGroup.add(clamp);

      const motorPosX = 1.66;
      const motorBase = new THREE.Mesh(motorBaseGeo, bodyMat);
      motorBase.position.set(motorPosX, 0.02, 0);
      addCadEdges(motorBase, edgeIvoryMat, 22);
      armGroup.add(motorBase);

      const coil = new THREE.Mesh(coilBandGeo, copperMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.set(motorPosX, 0.085, 0);
      armGroup.add(coil);

      const bell = new THREE.Mesh(motorBellGeo, carbonMat);
      bell.position.set(motorPosX, 0.13, 0);
      addCadEdges(bell, edgeIvoryMat, 22);
      armGroup.add(bell);

      const guard = new THREE.Mesh(
        guardGeo,
        track(
          new THREE.MeshBasicMaterial({
            color: idx < 2 ? 0x6fa394 : 0xf2f2f0,
            transparent: true,
            opacity: idx < 2 ? 0.26 : 0.15,
          }),
        ),
      );
      guard.rotation.x = Math.PI / 2;
      guard.position.set(motorPosX, 0.22, 0);
      armGroup.add(guard);

      const propGroup = new THREE.Group();
      propGroup.position.set(motorPosX, 0.215, 0);
      propGroup.rotation.y = idx * 0.9;
      propGroup.userData = { dir: idx % 2 === 0 ? 1 : -1 };

      const hub = new THREE.Mesh(propHubGeo, copperMat);
      addCadEdges(hub, edgeIvorySoftMat, 26);
      propGroup.add(hub);

      const bladeA = new THREE.Mesh(bladeGeo, bodyMat);
      bladeA.rotation.x = 0.09;
      addCadEdges(bladeA, edgeIvoryMat, 22);
      propGroup.add(bladeA);

      const bladeB = new THREE.Mesh(bladeGeo, bodyMat);
      bladeB.rotation.y = Math.PI;
      bladeB.rotation.x = -0.09;
      addCadEdges(bladeB, edgeIvoryMat, 22);
      propGroup.add(bladeB);

      armGroup.add(propGroup);
      propellers.push(propGroup);
    });

    // 7. Landing Gear Skids
    const skidGeo = track(new THREE.CylinderGeometry(0.022, 0.022, 1.56, 12));
    const strutGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 10));
    const capGeo = track(new THREE.SphereGeometry(0.028, 10, 10));

    for (const side of [-1, 1]) {
      const skid = new THREE.Mesh(skidGeo, carbonMat);
      skid.rotation.z = Math.PI / 2;
      skid.position.set(0.06, -0.62, side * 0.62);
      addCadEdges(skid, edgeIvorySoftMat, 30);
      droneRoot.add(skid);

      for (const end of [-1, 1]) {
        const cap = new THREE.Mesh(capGeo, slateMat);
        cap.position.set(0.06 + end * 0.78, -0.62, side * 0.62);
        droneRoot.add(cap);
      }

      for (const sx of [-0.34, 0.34]) {
        const strut = new THREE.Mesh(strutGeo, carbonMat);
        strut.position.set(sx, -0.38, side * 0.5);
        strut.rotation.x = side * 0.42;
        addCadEdges(strut, edgeIvorySoftMat, 30);
        droneRoot.add(strut);
      }
    }

    // Smooth flight physics state
    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothProgress = 0;
    let currentX = KEYFRAMES[0].x;
    let prevX = KEYFRAMES[0].x;
    let bankRoll = 0;
    let prevScrollY = window.scrollY;
    let isMobile = window.innerWidth < 768;

    const onPointerMove = (e: PointerEvent) => {
      pointerTargetX = (e.clientX / (window.innerWidth || 1)) * 2 - 1;
      pointerTargetY = (e.clientY / (window.innerHeight || 1)) * 2 - 1;
    };

    const onResize = () => {
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;
      isMobile = w < 768;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const clock = new THREE.Clock();
    let rafId = 0;
    let alive = true;

    const tick = () => {
      if (!alive) return;

      const t = clock.getElapsedTime();
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const rawProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      const scrollVelocity = Math.min(2.4, Math.abs(window.scrollY - prevScrollY) * 0.045);
      prevScrollY = window.scrollY;

      // Liquid-smooth flight interpolation
      smoothProgress += (rawProgress - smoothProgress) * 0.068;
      pointerX += (pointerTargetX - pointerX) * 0.05;
      pointerY += (pointerTargetY - pointerY) * 0.05;

      const kf = sampleKeyframes(smoothProgress);

      const aspectFit = Math.max(0.54, Math.min(1.0, camera.aspect / 1.55));
      const mobileFactor = isMobile ? 0.56 : aspectFit;
      const mobileOffsetX = isMobile ? 0.32 : aspectFit;

      // Natural aerodynamic banking into horizontal flight turns
      const targetX = kf.x * mobileOffsetX;
      currentX += (targetX - currentX) * 0.14;
      const vx = currentX - prevX;
      prevX = currentX;
      const targetBank = Math.max(-0.28, Math.min(0.28, -vx * 3.8));
      bankRoll += (targetBank - bankRoll) * 0.1;

      const bobY = Math.sin(t * 1.1) * 0.055;
      const bobPitch = Math.sin(t * 0.85) * 0.022;

      droneRoot.position.set(currentX, kf.y + bobY, kf.z);
      droneRoot.rotation.set(
        kf.rx + pointerY * 0.12 + bobPitch,
        kf.ry + pointerX * 0.2 + Math.sin(t * 0.38) * 0.05,
        kf.rz + bankRoll + pointerX * -0.05,
      );
      droneRoot.scale.setScalar(kf.scale * mobileFactor);

      // Exploded Pixhawk canopy lift during Experiences fly-by
      canopyGroup.position.y = kf.explode * 0.52;
      avionicsGroup.position.y = kf.explode * 0.15;

      // Spinning propellers accelerate softly during fast scrolling
      const propSpeed = 0.22 + scrollVelocity * 0.36;
      for (const prop of propellers) {
        prop.rotation.y += propSpeed * (prop.userData.dir as number);
      }

      // Pulse TF-Luna LiDAR scan cone & rings in open Metrics negative space
      coneMat.opacity = kf.lidar * 0.12;
      for (const ring of pingRings) {
        const phase = (t * 0.55 + (ring.userData.phase as number)) % 1;
        ring.position.y = -0.18 - phase * 1.65;
        ring.scale.setScalar(0.55 + phase * 1.38);
        (ring.material as THREE.MeshBasicMaterial).opacity =
          kf.lidar * (1 - phase) * 0.44;
      }

      const opacityScale = isMobile ? 0.48 : 1.0;
      container.style.opacity = (kf.opacity * opacityScale).toFixed(3);

      // Update whisper-quiet direct-DOM CAD telemetry strip (zero React re-renders)
      if (hudRef.current && hudTextRef.current) {
        const phase =
          kf.p < 0.1
            ? 'HERO ORBIT'
            : kf.p < 0.26
              ? 'BIO PASS'
              : kf.p < 0.45
                ? 'CANOPY OPEN'
                : kf.p < 0.63
                  ? 'LIDAR ACTIVE'
                  : kf.p < 0.79
                    ? 'TOP VIEW'
                    : kf.p < 0.9
                      ? 'CRUISE'
                      : 'OVER WATER';
        const alt = (6.4 + Math.max(0, kf.y + 1.5) * 4.8).toFixed(1);
        const hdg = (((Math.round(((kf.ry * 180) / Math.PI) % 360) + 360) % 360))
          .toString()
          .padStart(3, '0');
        hudTextRef.current.textContent = `UAV · ALT ${alt}M · HDG ${hdg}° · ${phase}`;
        const hudFade =
          smoothProgress > 0.89 ? Math.max(0, (0.96 - smoothProgress) / 0.07) : 0.78;
        hudRef.current.style.opacity = hudFade.toFixed(3);
      }

      renderer.render(scene, camera);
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
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <>
      <div
        ref={containerRef}
        className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
        aria-hidden="true"
      />
      <div
        ref={hudRef}
        className="pointer-events-none fixed bottom-5 left-6 z-30 hidden items-center gap-2.5 mix-blend-difference lg:flex"
        aria-hidden="true"
      >
        <span className="h-[1px] w-5 bg-[#F2F2F0]/55" />
        <span
          ref={hudTextRef}
          className="font-sans text-[9px] uppercase tracking-[0.16em] text-[#F2F2F0]/80 tabular-nums"
        >
          UAV · ALT 14.0M · HDG 330° · HERO ORBIT
        </span>
      </div>
    </>
  );
}
