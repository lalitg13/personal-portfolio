import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Editorial WebGL backdrop for the /about hero.
 * Precision gyroscopic gimbal rings + Fibonacci LiDAR point cloud echoing
 * autonomous drones, optics, and robotics control systems.
 * Choreographed continuously to scroll progress and damped pointer parallax.
 */
export function HeroScene3D() {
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
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0, 0.15, 7.6);

    const root = new THREE.Group();
    scene.add(root);

    // 1. Concentric precision gimbal rings
    const outerRingGeo = new THREE.TorusGeometry(2.65, 0.0085, 8, 128);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0xf2f2f0,
      transparent: true,
      opacity: 0.22,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI * 0.36;
    root.add(outerRing);

    const midRingGeo = new THREE.TorusGeometry(2.08, 0.011, 8, 112);
    const midRingMat = new THREE.MeshBasicMaterial({
      color: 0x4a7065,
      transparent: true,
      opacity: 0.56,
    });
    const midRing = new THREE.Mesh(midRingGeo, midRingMat);
    midRing.rotation.y = Math.PI * 0.25;
    midRing.rotation.x = -Math.PI * 0.18;
    root.add(midRing);

    const innerRingGeo = new THREE.TorusGeometry(1.48, 0.0075, 8, 96);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0xf2f2f0,
      transparent: true,
      opacity: 0.3,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.z = Math.PI * 0.22;
    innerRing.rotation.x = Math.PI * 0.42;
    root.add(innerRing);

    // 2. Compass tick marks around outer gimbal ring
    const tickCount = 72;
    const tickPositions = new Float32Array(tickCount * 2 * 3);
    for (let i = 0; i < tickCount; i++) {
      const angle = (i / tickCount) * Math.PI * 2;
      const major = i % 6 === 0;
      const rIn = 2.68;
      const rOut = major ? 2.86 : 2.77;
      const idx = i * 6;
      tickPositions[idx] = Math.cos(angle) * rIn;
      tickPositions[idx + 1] = Math.sin(angle) * rIn;
      tickPositions[idx + 2] = 0;
      tickPositions[idx + 3] = Math.cos(angle) * rOut;
      tickPositions[idx + 4] = Math.sin(angle) * rOut;
      tickPositions[idx + 5] = 0;
    }
    const ticksGeo = new THREE.BufferGeometry();
    ticksGeo.setAttribute('position', new THREE.BufferAttribute(tickPositions, 3));
    const ticksMat = new THREE.LineBasicMaterial({
      color: 0xf2f2f0,
      transparent: true,
      opacity: 0.26,
    });
    const ticks = new THREE.LineSegments(ticksGeo, ticksMat);
    outerRing.add(ticks);

    // 3. Minimal wireframe icosahedron core (architectural struts only)
    const coreBaseGeo = new THREE.IcosahedronGeometry(0.98, 0);
    const coreEdgesGeo = new THREE.EdgesGeometry(coreBaseGeo);
    const coreMat = new THREE.LineBasicMaterial({
      color: 0x9ab5ab,
      transparent: true,
      opacity: 0.34,
    });
    const coreMesh = new THREE.LineSegments(coreEdgesGeo, coreMat);
    root.add(coreMesh);

    // 4. Precision axis crosshairs
    const axisPositions = new Float32Array([
      -3.35, 0, 0, 3.35, 0, 0,
      0, -3.35, 0, 0, 3.35, 0,
      0, 0, -2.5, 0, 0, 2.5,
    ]);
    const axisGeo = new THREE.BufferGeometry();
    axisGeo.setAttribute('position', new THREE.BufferAttribute(axisPositions, 3));
    const axisMat = new THREE.LineBasicMaterial({
      color: 0xf2f2f0,
      transparent: true,
      opacity: 0.1,
    });
    const axes = new THREE.LineSegments(axisGeo, axisMat);
    root.add(axes);

    // 5. Fibonacci LiDAR point-cloud sphere shell
    const pointCount = 960;
    const basePositions = new Float32Array(pointCount * 3);
    const livePositions = new Float32Array(pointCount * 3);
    const pointColors = new Float32Array(pointCount * 3);

    const ivory = new THREE.Color(0xf2f2f0);
    const sage = new THREE.Color(0x6c9a8b);
    const copper = new THREE.Color(0xa66b4f);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < pointCount; i++) {
      const y = 1 - (i / (pointCount - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      // Subtle radial variance simulating sensor depth returns
      const jitter = 0.94 + Math.sin(i * 12.9898) * 0.06;
      const r = 2.38 * jitter;
      const x = Math.cos(theta) * radiusAtY * r;
      const z = Math.sin(theta) * radiusAtY * r;
      const py = y * r;

      const idx = i * 3;
      basePositions[idx] = x;
      basePositions[idx + 1] = py;
      basePositions[idx + 2] = z;
      livePositions[idx] = x;
      livePositions[idx + 1] = py;
      livePositions[idx + 2] = z;

      const pick = i % 17 === 0 ? copper : i % 3 === 0 ? sage : ivory;
      pointColors[idx] = pick.r;
      pointColors[idx + 1] = pick.g;
      pointColors[idx + 2] = pick.b;
    }

    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute('position', new THREE.BufferAttribute(livePositions, 3));
    cloudGeo.setAttribute('color', new THREE.BufferAttribute(pointColors, 3));
    const cloudMat = new THREE.PointsMaterial({
      size: 0.032,
      vertexColors: true,
      transparent: true,
      opacity: 0.58,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const pointCloud = new THREE.Points(cloudGeo, cloudMat);
    root.add(pointCloud);

    // Pointer + Scroll tracking (damped via lerp)
    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let scrollProgress = 0;
    let smoothScroll = 0;

    const onPointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / (window.innerWidth || 1)) * 2 - 1;
      const ny = (event.clientY / (window.innerHeight || 1)) * 2 - 1;
      pointerTargetX = nx;
      pointerTargetY = ny;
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
      const heroHeight = container.offsetHeight || window.innerHeight || 1;
      scrollProgress = Math.max(0, Math.min(1.25, window.scrollY / heroHeight));

      if (scrollProgress < 1.24) {
        smoothScroll += (scrollProgress - smoothScroll) * 0.085;
        pointerX += (pointerTargetX - pointerX) * 0.055;
        pointerY += (pointerTargetY - pointerY) * 0.055;

        // Scroll-choreographed depth, tilt & gimbal counter-rotation
        root.position.y = smoothScroll * 1.15;
        root.rotation.y = t * 0.08 + smoothScroll * 1.35 + pointerX * 0.24;
        root.rotation.x = smoothScroll * 0.65 + pointerY * 0.16;

        outerRing.rotation.z = t * 0.05 + smoothScroll * 1.2;
        midRing.rotation.x = -Math.PI * 0.18 + t * 0.09 - smoothScroll * 1.5;
        innerRing.rotation.y = t * 0.14 + smoothScroll * 2.1;

        coreMesh.rotation.y = -t * 0.18 + smoothScroll * 1.8;
        coreMesh.rotation.x = t * 0.11 - smoothScroll * 1.1;

        // LiDAR scan cloud gently expands outward as user scrolls past hero
        const expand = 1 + smoothScroll * 0.52;
        const posAttr = cloudGeo.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const breath = 1 + Math.sin(t * 0.55) * 0.018;
        const scaleFactor = expand * breath;
        for (let i = 0; i < arr.length; i++) {
          arr[i] = basePositions[i] * scaleFactor;
        }
        posAttr.needsUpdate = true;

        // Camera drifts back gracefully
        camera.position.z = 7.6 + smoothScroll * 2.8;
        camera.position.x = pointerX * 0.35;
        camera.position.y = 0.15 - pointerY * 0.25 + smoothScroll * 0.35;
        camera.lookAt(0, root.position.y * 0.45, 0);

        // Subtle fade out approaching Bio Band
        const fade = Math.max(0, 1 - smoothScroll * 0.95);
        container.style.opacity = fade.toFixed(3);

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

      outerRingGeo.dispose();
      outerRingMat.dispose();
      midRingGeo.dispose();
      midRingMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      ticksGeo.dispose();
      ticksMat.dispose();
      coreBaseGeo.dispose();
      coreEdgesGeo.dispose();
      coreMat.dispose();
      axisGeo.dispose();
      axisMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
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
