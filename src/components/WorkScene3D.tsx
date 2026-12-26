import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Editorial WebGL backdrop for the /work hero.
 * Stacked architectural PCB/wafer layers that separate into an exploded 3D
 * engineering teardown as the user scrolls down into the project index.
 */
export function WorkScene3D() {
  const containerRef = useRef<HTMLDivElement>(null);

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

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 1.35, 8.2);
    camera.lookAt(0, 0, 0);

    const root = new THREE.Group();
    scene.add(root);

    const layerCount = 5;
    const layers: THREE.Group[] = [];
    const disposables: { dispose: () => void }[] = [];

    const layerColors = [0xf2f2f0, 0x4a7065, 0xf2f2f0, 0x734935, 0x9ab5ab];
    const layerOpacities = [0.22, 0.56, 0.28, 0.48, 0.34];

    for (let i = 0; i < layerCount; i++) {
      const group = new THREE.Group();
      const size = 2.95 - i * 0.14;
      const boxGeo = new THREE.BoxGeometry(size, 0.045, size);
      const edgesGeo = new THREE.EdgesGeometry(boxGeo);
      const lineMat = new THREE.LineBasicMaterial({
        color: layerColors[i],
        transparent: true,
        opacity: layerOpacities[i],
      });
      const frame = new THREE.LineSegments(edgesGeo, lineMat);
      group.add(frame);

      // Subtle architectural inner trace grid on each wafer
      const divisions = 4;
      const half = size / 2;
      const step = size / divisions;
      const gridVerts: number[] = [];
      for (let d = 1; d < divisions; d++) {
        const offset = -half + d * step;
        gridVerts.push(offset, 0.025, -half, offset, 0.025, half);
        gridVerts.push(-half, 0.025, offset, half, 0.025, offset);
      }
      const gridGeo = new THREE.BufferGeometry();
      gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridVerts, 3));
      const gridMat = new THREE.LineBasicMaterial({
        color: layerColors[i],
        transparent: true,
        opacity: layerOpacities[i] * 0.42,
      });
      group.add(new THREE.LineSegments(gridGeo, gridMat));

      // Corner via points
      const cornerVerts = new Float32Array([
        -half, 0.025, -half,
        half, 0.025, -half,
        half, 0.025, half,
        -half, 0.025, half,
      ]);
      const cornerGeo = new THREE.BufferGeometry();
      cornerGeo.setAttribute('position', new THREE.BufferAttribute(cornerVerts, 3));
      const cornerMat = new THREE.PointsMaterial({
        color: i === 3 ? 0xa66b4f : 0xf2f2f0,
        size: 0.065,
        transparent: true,
        opacity: 0.65,
      });
      group.add(new THREE.Points(cornerGeo, cornerMat));

      const restY = (i - (layerCount - 1) / 2) * 0.24;
      group.position.y = restY;
      group.userData = { index: i, restY };

      root.add(group);
      layers.push(group);
      disposables.push(boxGeo, edgesGeo, lineMat, gridGeo, gridMat, cornerGeo, cornerMat);
    }

    // Subtle vertical corner guide rails connecting the exploded stack
    const guideVerts: number[] = [];
    const r = 1.48;
    for (const [x, z] of [
      [-r, -r],
      [r, -r],
      [r, r],
      [-r, r],
    ]) {
      guideVerts.push(x, -2.1, z, x, 2.1, z);
    }
    const guideGeo = new THREE.BufferGeometry();
    guideGeo.setAttribute('position', new THREE.Float32BufferAttribute(guideVerts, 3));
    const guideMat = new THREE.LineBasicMaterial({
      color: 0xf2f2f0,
      transparent: true,
      opacity: 0.08,
    });
    const guides = new THREE.LineSegments(guideGeo, guideMat);
    root.add(guides);
    disposables.push(guideGeo, guideMat);

    root.rotation.x = 0.28;
    root.rotation.y = Math.PI * 0.22;

    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothScroll = 0;

    const onPointerMove = (event: PointerEvent) => {
      pointerTargetX = (event.clientX / (window.innerWidth || 1)) * 2 - 1;
      pointerTargetY = (event.clientY / (window.innerHeight || 1)) * 2 - 1;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const clock = new THREE.Clock();
    let rafId = 0;
    let alive = true;

    const renderLoop = () => {
      if (!alive) return;
      const t = clock.getElapsedTime();
      const heroH = container.offsetHeight || window.innerHeight || 1;
      const scrollProgress = Math.max(0, Math.min(1.25, window.scrollY / heroH));

      if (scrollProgress < 1.24) {
        smoothScroll += (scrollProgress - smoothScroll) * 0.09;
        pointerX += (pointerTargetX - pointerX) * 0.055;
        pointerY += (pointerTargetY - pointerY) * 0.055;

        // Rotate smoothly and tilt with mouse
        root.rotation.y = Math.PI * 0.22 + t * 0.1 + smoothScroll * 1.15 + pointerX * 0.28;
        root.rotation.x = 0.28 + smoothScroll * 0.38 + pointerY * 0.14;
        root.position.y = smoothScroll * 0.65;

        // Explode stacked layers apart on scroll
        const spread = 1 + smoothScroll * 2.45;
        for (const layer of layers) {
          const i = layer.userData.index as number;
          const restY = layer.userData.restY as number;
          const hoverBob = Math.sin(t * 0.9 + i * 0.7) * 0.03;
          layer.position.y = restY * spread + hoverBob;
          layer.rotation.y = smoothScroll * (i % 2 === 0 ? 0.16 : -0.16);
        }

        guides.scale.y = 0.45 + smoothScroll * 0.75;
        camera.position.z = 8.2 + smoothScroll * 1.9;
        camera.lookAt(0, root.position.y * 0.4, 0);

        container.style.opacity = Math.max(0, 1 - smoothScroll * 0.95).toFixed(3);
        renderer.render(scene, camera);
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);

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
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
}
