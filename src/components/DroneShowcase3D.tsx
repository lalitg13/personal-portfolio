import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { soundEngine } from '../utils/sound';

function createOctagonPlate(radius: number, thickness: number, bevel = 0.022) {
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

interface DroneShowcase3DProps {
  /** Compact mode hides drag/explode HUD (for list thumbnails) */
  compact?: boolean;
  className?: string;
}

/**
 * Interactive Studio 3D CAD Engineering Viewer for the Waterproof LiDAR Flood-Detection Drone.
 * Replaces the old AI drone photo with a real-time multi-part Three.js model featuring:
 * - Drag-to-orbit 360° camera control + gentle autonomous showcase rotation
 * - Explode / Assemble toggle revealing internal Pixhawk PCB, LiPo battery, GPS mast,
 *   ESP32-CAM lens barrel, and TF-Luna LiDAR dual-lens pod
 * - Live pulsing TF-Luna LiDAR scan cone & expanding water-level grid ripple rings
 */
export function DroneShowcase3D({ compact = false, className = '' }: DroneShowcase3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const altRef = useRef<HTMLSpanElement>(null);
  const explodedRef = useRef(false);
  const [exploded, setExploded] = useState(false);

  const toggleExplode = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    soundEngine.playTick();
    explodedRef.current = !explodedRef.current;
    setExploded(explodedRef.current);
  };

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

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

    const width = wrap.clientWidth || 640;
    const height = wrap.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x09090b, 1);
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    const camRadius = compact ? 5.9 : 5.45;
    camera.position.set(0, 2.2, camRadius);
    camera.lookAt(0, -0.05, 0);

    // Crisp monochrome architectural studio lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(5, 7, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xd4d4d8, 0.8);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(o: T): T => {
      disposables.push(o);
      return o;
    };

    const shellMat = track(
      new THREE.MeshStandardMaterial({ color: 0x16161a, metalness: 0.62, roughness: 0.34 }),
    );
    const metalMat = track(
      new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.65, roughness: 0.28 }),
    );
    const pcbMat = track(
      new THREE.MeshStandardMaterial({ color: 0x3f3f46, metalness: 0.35, roughness: 0.45 }),
    );
    const glassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.9,
        roughness: 0.12,
        transparent: true,
        opacity: 0.45,
      }),
    );
    const lineWhite = track(
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 }),
    );
    const lineSubtle = track(
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32 }),
    );
    const ringMat = track(
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2 }),
    );

    const addEdges = (mesh: THREE.Mesh, mat: THREE.LineBasicMaterial = lineWhite) => {
      const e = track(new THREE.EdgesGeometry(mesh.geometry, 20));
      mesh.add(new THREE.LineSegments(e, mat));
    };

    // Simulated floodwater wireframe datum plane beneath the drone
    const waterGrid = new THREE.GridHelper(10, 20, 0x3f3f46, 0x1f1f24);
    waterGrid.position.y = -1.24;
    scene.add(waterGrid);

    // Expanding LiDAR water-level measurement ripple rings
    const scanRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }[] = [];
    for (let i = 0; i < 3; i++) {
      const rGeo = track(new THREE.RingGeometry(0.18, 0.215, 64));
      const rMat = track(
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.4,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      const mesh = new THREE.Mesh(rGeo, rMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(0.12, -1.225, 0);
      scene.add(mesh);
      scanRings.push({ mesh, mat: rMat, phase: i / 3 });
    }

    // Master drone assembly
    const drone = new THREE.Group();
    scene.add(drone);

    // Lower waterproof octagonal airframe plate
    const basePlate = new THREE.Mesh(track(createOctagonPlate(0.68, 0.085, 0.024)), shellMat);
    addEdges(basePlate, lineWhite);
    drone.add(basePlate);

    // Internal avionics: LiPo battery pack (shifts down subtly on explode)
    const batteryGroup = new THREE.Group();
    const battery = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.14, 0.36)), shellMat);
    battery.position.y = -0.11;
    addEdges(battery, lineSubtle);
    batteryGroup.add(battery);
    const strap = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.155, 0.38)), metalMat);
    strap.position.y = -0.11;
    addEdges(strap, lineSubtle);
    batteryGroup.add(strap);
    drone.add(batteryGroup);

    // Internal avionics: Pixhawk Autopilot flight controller PCB
    const pixhawkGroup = new THREE.Group();
    const pcb = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.055, 0.34)), pcbMat);
    pcb.position.y = 0.095;
    addEdges(pcb, lineWhite);
    pixhawkGroup.add(pcb);
    const chip = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.04, 0.16)), metalMat);
    chip.position.set(0, 0.135, 0);
    addEdges(chip, lineSubtle);
    pixhawkGroup.add(chip);
    const pins = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.03, 0.04)), metalMat);
    pins.position.set(0, 0.135, 0.12);
    pixhawkGroup.add(pins);
    drone.add(pixhawkGroup);

    // Removable top sealed canopy + Pixhawk GPS mast & puck antenna
    const canopyGroup = new THREE.Group();
    const dome = new THREE.Mesh(track(createOctagonPlate(0.58, 0.16, 0.038)), shellMat);
    dome.position.y = 0.21;
    addEdges(dome, lineWhite);
    canopyGroup.add(dome);
    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.022, 0.32, 12)), metalMat);
    mast.position.set(-0.22, 0.44, 0);
    canopyGroup.add(mast);
    const gpsPuck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.14, 0.045, 24)), metalMat);
    gpsPuck.position.set(-0.22, 0.61, 0);
    addEdges(gpsPuck, lineWhite);
    canopyGroup.add(gpsPuck);
    drone.add(canopyGroup);

    // Front ESP32-CAM lens assembly
    const camGroup = new THREE.Group();
    const camHousing = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.14, 0.22)), shellMat);
    camHousing.position.set(0.64, 0.03, 0);
    addEdges(camHousing, lineWhite);
    camGroup.add(camHousing);
    const lensBarrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.068, 0.12, 20)), metalMat);
    lensBarrel.rotation.z = Math.PI / 2;
    lensBarrel.position.set(0.76, 0.03, 0);
    addEdges(lensBarrel, lineWhite);
    camGroup.add(lensBarrel);
    const lensGlass = new THREE.Mesh(track(new THREE.CircleGeometry(0.046, 20)), glassMat);
    lensGlass.rotation.y = Math.PI / 2;
    lensGlass.position.set(0.822, 0.03, 0);
    camGroup.add(lensGlass);
    drone.add(camGroup);

    // Underside TF-Luna LiDAR rangefinder pod + translucent scanning laser cone
    const lidarGroup = new THREE.Group();
    const pod = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.11, 0.18)), metalMat);
    pod.position.set(0.12, -0.23, 0);
    addEdges(pod, lineWhite);
    lidarGroup.add(pod);
    for (const zOff of [-0.045, 0.045]) {
      const optic = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 16)), shellMat);
      optic.position.set(0.12, -0.29, zOff);
      addEdges(optic, lineWhite);
      lidarGroup.add(optic);
    }
    drone.add(lidarGroup);

    // Downward translucent TF-Luna laser cone connecting pod to floodwater datum
    const beamMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.075,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const beamGeo = track(new THREE.ConeGeometry(0.56, 0.98, 28, 1, true));
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(0.12, -0.76, 0);
    scene.add(beam);

    // 4 angled arms, landing skids, motor bells, dual blades & rotor motion rings
    const armGroups: { group: THREE.Group; baseDir: THREE.Vector3; prop: THREE.Group }[] = [];
    const armGeo = track(new THREE.BoxGeometry(1.32, 0.06, 0.115));
    const motorGeo = track(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 20));
    const skidLegGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8));
    const bladeGeo = track(new THREE.BoxGeometry(1.22, 0.016, 0.105));
    const ringGeo = track(new THREE.TorusGeometry(0.64, 0.01, 6, 40));

    [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75].forEach((a, idx) => {
      const g = new THREE.Group();
      g.rotation.y = a;

      const arm = new THREE.Mesh(armGeo, shellMat);
      arm.position.set(0.95, 0.0, 0);
      addEdges(arm, lineWhite);
      g.add(arm);

      const motor = new THREE.Mesh(motorGeo, metalMat);
      motor.position.set(1.48, 0.06, 0);
      addEdges(motor, lineSubtle);
      g.add(motor);

      const leg = new THREE.Mesh(skidLegGeo, shellMat);
      leg.position.set(1.32, -0.22, 0);
      addEdges(leg, lineSubtle);
      g.add(leg);

      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(1.48, 0.145, 0);
      g.add(ring);

      const prop = new THREE.Group();
      prop.position.set(1.48, 0.14, 0);
      prop.userData = { dir: idx % 2 === 0 ? 1 : -1 };
      const blade = new THREE.Mesh(bladeGeo, shellMat);
      addEdges(blade, lineWhite);
      prop.add(blade);
      g.add(prop);

      drone.add(g);
      armGroups.push({
        group: g,
        baseDir: new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)),
        prop,
      });
    });

    // Pointer drag orbit controls (non-compact mode)
    let yaw = 0.55;
    let pitch = 0.36;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e: PointerEvent) => {
      if (compact) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      yaw += dx * 0.01;
      pitch = Math.max(0.08, Math.min(1.18, pitch + dy * 0.008));
    };
    const onUp = () => {
      dragging = false;
    };

    wrap.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });

    const onResize = () => {
      if (!wrap) return;
      const w = wrap.clientWidth || 640;
      const h = wrap.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let explodeProg = 0;
    let lastHudUpdate = 0;
    let rafId = 0;
    let alive = true;

    const tick = () => {
      if (!alive) return;
      const t = clock.getElapsedTime();
      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const visible = rect.bottom >= -120 && rect.top <= vh + 120;

      if (visible) {
        if (!dragging && !reducedMotion) {
          yaw += 0.0045;
        }
        const bob = reducedMotion ? 0 : Math.sin(t * 1.45) * 0.06;
        drone.position.y = bob;
        drone.rotation.y = yaw;
        drone.rotation.x = Math.sin(t * 0.9) * 0.025;

        // Smooth explode / assemble transition
        const targetExp = explodedRef.current ? 1 : 0;
        explodeProg += (targetExp - explodeProg) * 0.1;

        canopyGroup.position.y = explodeProg * 0.72;
        pixhawkGroup.position.y = explodeProg * 0.28;
        batteryGroup.position.y = -explodeProg * 0.22;
        lidarGroup.position.y = -explodeProg * 0.44;
        camGroup.position.x = explodeProg * 0.42;

        for (const a of armGroups) {
          const offset = explodeProg * 0.34;
          a.group.position.set(
            a.baseDir.x * offset,
            0,
            a.baseDir.z * offset,
          );
          if (!reducedMotion) {
            a.prop.rotation.y += 0.22 * (a.prop.userData.dir as number);
          }
        }

        // Pulse LiDAR scan cone & floodwater ripple rings
        const lidarY = drone.position.y - 0.28 - explodeProg * 0.44;
        const beamH = Math.max(0.25, lidarY - -1.24);
        beam.scale.y = beamH / 0.98;
        beam.position.set(0.12, -1.24 + beamH * 0.5, 0);
        beamMat.opacity = 0.055 + Math.sin(t * 2.8) * 0.02;

        for (const sr of scanRings) {
          const cycle = (t * 0.48 + sr.phase) % 1;
          sr.mesh.scale.setScalar(0.55 + cycle * 4.4);
          sr.mat.opacity = (1 - cycle) * 0.36;
        }

        camera.position.set(
          0,
          Math.sin(pitch) * camRadius,
          Math.cos(pitch) * camRadius,
        );
        camera.lookAt(0, -0.18 + explodeProg * 0.1, 0);

        if (altRef.current && t - lastHudUpdate > 0.16) {
          lastHudUpdate = t;
          const alt = 1.24 + bob;
          altRef.current.textContent = `ALT ${alt.toFixed(2)}m · LIDAR`;
        }

        renderer.render(scene, camera);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      wrap.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === wrap) {
        wrap.removeChild(renderer.domElement);
      }
    };
  }, [compact]);

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[#09090b] text-white ${className}`}
    >
      <div
        ref={wrapRef}
        className={`h-full w-full ${compact ? '' : 'cursor-grab active:cursor-grabbing'}`}
        aria-label="Interactive 3D CAD model of the Waterproof LiDAR Flood-Detection Drone"
      />

      {/* Minimal engineering CAD HUD */}
      {!compact && (
        <>
          <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-white/85 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            CAD · Waterproof LiDAR UAV
          </div>

          <div className="pointer-events-none absolute right-4 top-4 rounded-full border border-white/15 bg-black/55 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#A1A1AA] backdrop-blur-sm">
            <span ref={altRef}>ALT 1.24m · LIDAR</span>
          </div>

          <div className="pointer-events-none absolute bottom-4 left-4 hidden rounded-full border border-white/12 bg-black/45 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#A1A1AA] backdrop-blur-sm sm:block">
            Drag to orbit 360°
          </div>

          <button
            type="button"
            onClick={toggleExplode}
            className="absolute bottom-4 right-4 z-20 rounded-full border border-white/25 bg-black/70 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#050505]"
          >
            {exploded ? 'Assemble' : 'Explode View'}
          </button>
        </>
      )}
    </div>
  );
}
