import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { soundEngine } from '../utils/sound';

function createOctagonPlate(radius: number, thickness: number, bevel = 0.024) {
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

/**
 * Interactive 3D CAD Drone centerpiece for the crisp light (#FFFFFF) Footer.
 * Clicking spins the drone fast, pops its canopy to reveal the flight stack,
 * and plays a soft tactile click + airy whoosh if audio is enabled.
 */
export function InteractiveFooterPiece() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const impulseRef = useRef(0);
  const [spinCount, setSpinCount] = useState(0);

  const triggerSpin = () => {
    impulseRef.current = Math.min(0.45, impulseRef.current + 0.28);
    setSpinCount((c) => c + 1);
    soundEngine.playWhoosh();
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

    const width = wrap.clientWidth || 320;
    const height = wrap.clientHeight || 220;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 1.55, 5.4);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(4, 6, 4);
    scene.add(key);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(o: T): T => {
      disposables.push(o);
      return o;
    };

    const solidDark = track(
      new THREE.MeshStandardMaterial({ color: 0x0a0a0a, metalness: 0.55, roughness: 0.35 }),
    );
    const solidLight = track(
      new THREE.MeshStandardMaterial({ color: 0xe4e4e7, metalness: 0.4, roughness: 0.42 }),
    );
    const edgeDark = track(
      new THREE.LineBasicMaterial({ color: 0x0a0a0a, transparent: true, opacity: 0.65 }),
    );
    const edgeLight = track(
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }),
    );

    const addEdges = (mesh: THREE.Mesh, mat: THREE.LineBasicMaterial) => {
      const e = track(new THREE.EdgesGeometry(mesh.geometry, 20));
      mesh.add(new THREE.LineSegments(e, mat));
    };

    const drone = new THREE.Group();
    scene.add(drone);

    const base = new THREE.Mesh(track(createOctagonPlate(0.66, 0.09, 0.022)), solidDark);
    addEdges(base, edgeLight);
    drone.add(base);

    const core = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.09, 0.24)), solidLight);
    core.position.y = 0.08;
    addEdges(core, edgeDark);
    drone.add(core);

    const canopy = new THREE.Group();
    const lid = new THREE.Mesh(track(createOctagonPlate(0.56, 0.14, 0.036)), solidDark);
    lid.position.y = 0.14;
    addEdges(lid, edgeLight);
    canopy.add(lid);

    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.022, 0.26, 12)), solidDark);
    mast.position.set(-0.2, 0.33, 0);
    canopy.add(mast);

    const puck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.13, 0.04, 20)), solidLight);
    puck.position.set(-0.2, 0.46, 0);
    addEdges(puck, edgeDark);
    canopy.add(puck);
    drone.add(canopy);

    const props: THREE.Group[] = [];
    const armGeo = track(new THREE.BoxGeometry(1.32, 0.06, 0.12));
    const motorGeo = track(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16));
    const bladeGeo = track(new THREE.BoxGeometry(1.24, 0.016, 0.11));
    const ringGeo = track(new THREE.TorusGeometry(0.66, 0.01, 6, 36));
    const ringMat = track(new THREE.MeshBasicMaterial({ color: 0x0a0a0a, transparent: true, opacity: 0.2 }));

    [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75].forEach((a, idx) => {
      const g = new THREE.Group();
      g.rotation.y = a;
      const arm = new THREE.Mesh(armGeo, solidDark);
      arm.position.set(0.95, 0, 0);
      addEdges(arm, edgeLight);
      g.add(arm);

      const m = new THREE.Mesh(motorGeo, solidLight);
      m.position.set(1.48, 0.05, 0);
      addEdges(m, edgeDark);
      g.add(m);

      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(1.48, 0.14, 0);
      g.add(ring);

      const p = new THREE.Group();
      p.position.set(1.48, 0.135, 0);
      p.userData = { dir: idx % 2 === 0 ? 1 : -1 };
      const blade = new THREE.Mesh(bladeGeo, solidDark);
      p.add(blade);
      g.add(p);
      props.push(p);

      drone.add(g);
    });

    const onResize = () => {
      if (!wrap) return;
      const w = wrap.clientWidth || 320;
      const h = wrap.clientHeight || 220;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let rafId = 0;
    let alive = true;

    const tick = () => {
      if (!alive) return;
      const t = clock.getElapsedTime();
      const impulse = impulseRef.current;
      impulseRef.current *= 0.94;

      drone.rotation.y += (reducedMotion ? 0 : 0.006) + impulse;
      drone.position.y = Math.sin(t * 1.4) * 0.04;
      canopy.position.y = Math.min(0.46, impulse * 1.5);

      for (const p of props) {
        p.rotation.y += ((reducedMotion ? 0 : 0.16) + impulse * 1.4) * (p.userData.dir as number);
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === wrap) {
        wrap.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center">
      <button
        type="button"
        onClick={triggerSpin}
        data-cursor="SPIN"
        className="group relative h-[210px] w-[310px] cursor-pointer sm:h-[240px] sm:w-[360px]"
        aria-label="Spin the 3D CAD drone centerpiece"
      >
        <div ref={wrapRef} className="h-full w-full" />
      </button>

      {/* Hand-drawn curved arrow + italic script micro-CTA */}
      <div className="mt-1 flex items-center gap-2 text-[#52525B]">
        <svg
          viewBox="0 0 42 26"
          className="h-5 w-8 -rotate-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M2 22 C14 22 24 16 32 4" />
          <path d="M26 5 L32 4 L34 10" />
        </svg>
        <span
          className="text-lg italic leading-none text-[#0A0A0A]"
          style={{ fontFamily: 'var(--font-script)' }}
        >
          {spinCount === 0 ? 'Click to spin it!' : 'Click to spin it again!'}
        </span>
      </div>
    </div>
  );
}
