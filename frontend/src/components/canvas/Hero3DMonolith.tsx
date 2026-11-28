'use client';

import { useRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface Hero3DMonolithProps {
  /** Container width */
  width?: number;
  /** Container height */
  height?: number;
  /** Reduced motion preference */
  reduceMotion?: boolean;
}

interface SlabData {
  basePosition: THREE.Vector3;
  baseRotation: THREE.Euler;
  baseScale: THREE.Vector3;
  velocity: THREE.Vector3;
  explosionVector: THREE.Vector3;
  rotationSpeed: THREE.Vector3;
  mesh: THREE.Mesh;
  wireframe: THREE.LineSegments;
  wireframeMat: THREE.LineBasicMaterial;
}

export function Hero3DMonolith({
  width = 1920,
  height = 1080,
  reduceMotion = false,
}: Hero3DMonolithProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const monolithRef = useRef<THREE.Group | null>(null);
  const slabsRef = useRef<SlabData[]>([]);
  const ringsRef = useRef<THREE.Mesh[]>([]);
  const particlesRef = useRef<THREE.Points | null>(null);
  const particlesGeometryRef = useRef<THREE.BufferGeometry | null>(null);
  const particlesMaterialRef = useRef<THREE.PointsMaterial | null>(null);
  const particlePositionsRef = useRef<Float32Array | null>(null);
  const particleVelocitiesRef = useRef<Float32Array | null>(null);
  const particleBasePositionsRef = useRef<Float32Array | null>(null);
  const timeRef = useRef(0);
  const isPausedRef = useRef(false);
  const scrollYRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const isInitializedRef = useRef(false);
  const particleTimeRef = useRef(0);

  // Configuration
  const config = useMemo(() => ({
    slabCount: 32,
    coreHeight: 4.2,
    maxRadius: 2.2,
    cameraZ: 8.2,
    fov: 35,
    maxScrollProgress: window.innerHeight,
    pointerInfluence: Math.max(width, height) * 0.35,
    pointerForce: Math.max(width, height) * 0.22,
    tiltMax: THREE.MathUtils.degToRad(16),
    particleCount: 2400,
    particleRadius: 3.5,
  }), [width, height]);

  // Initialize Three.js scene
  const initializeScene = () => {
    const container = containerRef.current;
    if (!container || !canvasRef.current) return;

    const rect = container.getBoundingClientRect();
    const w = rect.width || width;
    const h = rect.height || height;

    // Renderer - studio quality, no tone mapping for crisp architectural look
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.NoToneMapping;
    rendererRef.current = renderer;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera - PerspectiveCamera(35, width/height, 0.1, 100)
    const camera = new THREE.PerspectiveCamera(config.fov, w / h, 0.1, 100);
    camera.position.set(0, 0.15, config.cameraZ);
    camera.lookAt(0, 0.25, 0);
    cameraRef.current = camera;

    // Controlled architectural lighting - shaded brushed steel/concrete
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.8);
    dirLight1.position.set(6, 8, 7);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xffffff, 1.6);
    dirLight2.position.set(-6, -4, 5);
    scene.add(dirLight2);

    // Monolith group - centered at (0, 0.25, 0)
    const monolith = new THREE.Group();
    monolith.position.set(0, 0.25, 0);
    scene.add(monolith);
    monolithRef.current = monolith;

    // Materials - Shaded architectural brushed steel/concrete
    // color: 0x525252, roughness: 0.82, metalness: 0.12
    const slabMaterial = new THREE.MeshStandardMaterial({
      color: 0x525252,
      roughness: 0.82,
      metalness: 0.12,
    });

    const edgeMaterial = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.88,
    });

    // Generate 32 stepped, interlocking vertical & cantilevered architectural slabs
    const slabs: SlabData[] = [];

    for (let i = 0; i < config.slabCount; i++) {
      // Distribute slabs vertically along the monolith height
      const verticalProgress = i / (config.slabCount - 1); // 0 to 1
      const baseY = (verticalProgress - 0.5) * config.coreHeight; // -2.1 to 2.1

      // Vary slab dimensions architecturally
      const isVertical = i % 3 !== 0; // ~66% vertical slabs, ~33% cantilevered

      let slabWidth, slabHeight, slabDepth;
      let offsetX = 0, offsetZ = 0;

      if (isVertical) {
        // Vertical standing slabs
        slabWidth = 0.12 + Math.random() * 0.08;    // 0.12-0.20 thin
        slabHeight = 0.6 + Math.random() * 1.0;     // 0.6-1.6 tall
        slabDepth = 0.35 + Math.random() * 0.35;    // 0.35-0.70 deep
        // Radial offset for vertical slabs
        const radius = 0.4 + Math.random() * (config.maxRadius - 0.4);
        const angle = Math.random() * Math.PI * 2;
        offsetX = Math.cos(angle) * radius;
        offsetZ = Math.sin(angle) * radius;
      } else {
        // Cantilevered horizontal slabs
        slabWidth = 1.0 + Math.random() * 1.2;      // 1.0-2.2 wide
        slabHeight = 0.08 + Math.random() * 0.08;   // 0.08-0.16 thin
        slabDepth = 0.8 + Math.random() * 0.8;      // 0.8-1.6 deep
        // Cantilevered offset - extend outward
        const angle = Math.random() * Math.PI * 2;
        const radius = 0.8 + Math.random() * 1.0;
        offsetX = Math.cos(angle) * radius;
        offsetZ = Math.sin(angle) * radius;
      }

      const geometry = new THREE.BoxGeometry(slabWidth, slabHeight, slabDepth);

      const mesh = new THREE.Mesh(geometry, slabMaterial.clone());
      mesh.position.set(offsetX, baseY, offsetZ);

      // Subtle random rotation for organic feel
      mesh.rotation.y = (Math.random() - 0.5) * 0.3;
      mesh.rotation.x = (Math.random() - 0.5) * 0.05;
      mesh.rotation.z = (Math.random() - 0.5) * 0.05;

      // Wireframe edges - CRISP WHITE STROKES
      const edges = new THREE.EdgesGeometry(geometry);
      const wireframe = new THREE.LineSegments(edges, edgeMaterial.clone());
      wireframe.scale.copy(mesh.scale);
      wireframe.position.copy(mesh.position);
      wireframe.rotation.copy(mesh.rotation);
      mesh.add(wireframe);

      // Explosion vector for scroll dispersion
      const radialDist = Math.sqrt(offsetX * offsetX + offsetZ * offsetZ);
      const radialAngle = Math.atan2(offsetZ, offsetX);
      const explosionVector = new THREE.Vector3(
        Math.cos(radialAngle) * radialDist * 2.5,
        (Math.random() - 0.5) * 1.5,
        Math.sin(radialAngle) * radialDist * 2.5
      );

      // Random rotation speeds
      const rotationSpeed = new THREE.Vector3(
        (Math.random() - 0.5) * 0.4,
        (Math.random() - 0.5) * 0.4,
        (Math.random() - 0.5) * 0.4
      );

      const data: SlabData = {
        basePosition: new THREE.Vector3(offsetX, baseY, offsetZ),
        baseRotation: new THREE.Euler(mesh.rotation.x, mesh.rotation.y, mesh.rotation.z),
        baseScale: new THREE.Vector3(slabWidth, slabHeight, slabDepth),
        velocity: new THREE.Vector3(),
        explosionVector,
        rotationSpeed,
        mesh,
        wireframe,
        wireframeMat: edgeMaterial.clone(),
      };

      monolith.add(mesh);
      slabs.push(data);
    }

    // Two thin architectural wireframe rings (TorusGeometry)
    const ringGeometry1 = new THREE.TorusGeometry(2.15, 0.006, 12, 120);
    const ringGeometry2 = new THREE.TorusGeometry(2.15, 0.006, 12, 120);

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });

    const ring1 = new THREE.Mesh(ringGeometry1, ringMaterial.clone());
    ring1.rotation.x = Math.PI / 2; // Horizontal
    ring1.position.y = 0;
    monolith.add(ring1);

    const ring2 = new THREE.Mesh(ringGeometry2, ringMaterial.clone());
    ring2.rotation.x = Math.PI / 2;
    ring2.rotation.z = Math.PI / 4; // Tilted 45°
    ring2.position.y = 0;
    monolith.add(ring2);

    ringsRef.current = [ring1, ring2];
    slabsRef.current = slabs;

    // ============ PARTICLE CLOUD - 2,400 particles geometric sphere/halo ============
    const particleCount = config.particleCount;
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const basePositions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const alphas = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // Distribute particles in a spherical shell/halo around the monolith
      // Using Fibonacci sphere distribution for even coverage
      const phi = Math.acos(1 - 2 * (i + 0.5) / particleCount); // Polar angle
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);   // Azimuthal angle (golden angle)

      // Base radius with some variation for halo thickness
      const baseRadius = config.particleRadius + (Math.random() - 0.5) * 1.2; // 2.9 to 4.1

      const x = baseRadius * Math.sin(phi) * Math.cos(theta);
      const y = baseRadius * Math.sin(phi) * Math.sin(theta);
      const z = baseRadius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;

      velocities[i * 3] = 0;
      velocities[i * 3 + 1] = 0;
      velocities[i * 3 + 2] = 0;

      sizes[i] = 0.8 + Math.random() * 1.2; // 0.8 to 2.0
      alphas[i] = 0.3 + Math.random() * 0.5; // 0.3 to 0.8
    }

    const particlesGeometry = new THREE.BufferGeometry();
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    particlesGeometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));

    const particlesMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1,
      transparent: true,
      opacity: 1,
      vertexColors: false,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    particles.position.set(0, 0.25, 0); // Center with monolith
    scene.add(particles);

    particlesRef.current = particles;
    particlesGeometryRef.current = particlesGeometry;
    particlesMaterialRef.current = particlesMaterial;
    particlePositionsRef.current = positions;
    particleVelocitiesRef.current = velocities;
    particleBasePositionsRef.current = basePositions;

    isInitializedRef.current = true;
  };

  // Handle resize
  const handleResize = () => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const renderer = rendererRef.current;
    const camera = cameraRef.current;
    if (!container || !canvas || !renderer || !camera) return;

    const rect = container.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  };

  // Pointer handlers
  const handlePointerMove = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    pointerRef.current.x = clientX - rect.left - rect.width * 0.5;
    pointerRef.current.y = clientY - rect.top - rect.height * 0.5;
  };

  const handlePointerLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  // Animation loop
  const animate = () => {
    if (isPausedRef.current) {
      animationRef.current = requestAnimationFrame(animate);
      return;
    }

    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const monolith = monolithRef.current;
    const slabs = slabsRef.current;
    const rings = ringsRef.current;
    const particles = particlesRef.current;
    const particlesGeometry = particlesGeometryRef.current;
    const positions = particlePositionsRef.current;
    const velocities = particleVelocitiesRef.current;
    const basePositions = particleBasePositionsRef.current;

    if (!renderer || !scene || !camera || !monolith || !slabs.length || !particles || !positions || !velocities || !basePositions) {
      animationRef.current = requestAnimationFrame(animate);
      return;
    }

    timeRef.current += 1 / 60;
    particleTimeRef.current += 1 / 60;

    // Scroll progress from window.scrollY (passive read, zero React state)
    const scrollY = window.scrollY;
    scrollYRef.current = scrollY;
    const scrollProgress = Math.min(1, scrollY / config.maxScrollProgress);
    const easedProgress = 1 - Math.pow(1 - scrollProgress, 3); // Cubic ease-out

    // Pointer interaction - tilt
    const pointer = pointerRef.current;
    let targetTiltX = 0;
    let targetTiltY = 0;

    if (pointer && !reduceMotion) {
      targetTiltX = THREE.MathUtils.clamp(
        (pointer.y / (config.maxScrollProgress * 0.5)) * config.tiltMax,
        -config.tiltMax,
        config.tiltMax
      );
      targetTiltY = THREE.MathUtils.clamp(
        (pointer.x / (config.maxScrollProgress * 0.5)) * -config.tiltMax,
        -config.tiltMax,
        config.tiltMax
      );
    }

    // Smooth monolith tilt
    monolith.rotation.x += (targetTiltX - monolith.rotation.x) * 0.05;
    monolith.rotation.y += (targetTiltY - monolith.rotation.y) * 0.05;

    // Subtle idle rotation
    if (Math.abs(pointer.x) < 1 && Math.abs(pointer.y) < 1 && !reduceMotion) {
      monolith.rotation.y += 0.00012;
      monolith.rotation.x += 0.00006;
    }

    // Animate orbital rings on opposing axes
    if (!reduceMotion) {
      rings.forEach((ring, i) => {
        const speed = 0.00025 * (i === 0 ? 1 : -1.3);
        ring.rotation.x += speed * 0.5;
        ring.rotation.y += speed * 0.3;
        ring.rotation.z += speed;
      });
    }

    // ============ UPDATE PARTICLE CLOUD ============
    const particleCount = config.particleCount;
    const t = particleTimeRef.current;

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // Base position
      const baseX = basePositions[i3];
      const baseY = basePositions[i3 + 1];
      const baseZ = basePositions[i3 + 2];

      // Current position
      let x = positions[i3];
      let y = positions[i3 + 1];
      let z = positions[i3 + 2];

      // Velocity
      let vx = velocities[i3];
      let vy = velocities[i3 + 1];
      let vz = velocities[i3 + 2];

      // ---- SWIRL MOTION (always active when not reduced motion) ----
      if (!reduceMotion) {
        // Slow orbital rotation around Y axis
        const swirlSpeed = 0.00015;
        const swirlAngle = t * swirlSpeed + i * 0.01;
        const cosA = Math.cos(swirlAngle);
        const sinA = Math.sin(swirlAngle);
        const rx = baseX * cosA - baseZ * sinA;
        const rz = baseX * sinA + baseZ * cosA;

        // Vertical breathing
        const breathe = Math.sin(t * 0.0008 + i * 0.05) * 0.15;
        const targetX = rx;
        const targetY = baseY + breathe;
        const targetZ = rz;

        // Spring toward swirl target
        const springK = 0.02;
        vx += (targetX - x) * springK;
        vy += (targetY - y) * springK;
        vz += (targetZ - z) * springK;
      }

      // ---- POINTER MAGNETIC REPULSION/SWIRL ----
      if (pointer && !reduceMotion) {
        const dx = x - pointer.x * 0.002;
        const dy = y - pointer.y * 0.002;
        const dist2D = Math.sqrt(dx * dx + dy * dy);
        const influenceRadius = config.pointerInfluence * 0.0025;

        if (dist2D < influenceRadius && dist2D > 0.01) {
          const force = (1 - dist2D / influenceRadius) * config.pointerForce * 0.0008;
          const angle = Math.atan2(dy, dx);
          // Repel radially + swirl tangentially
          const tangentialAngle = angle + Math.PI / 2;
          vx += Math.cos(tangentialAngle) * force * 0.5 + Math.cos(angle) * force * 0.3;
          vy += Math.sin(tangentialAngle) * force * 0.3;
          vz += Math.cos(angle) * force * 0.2;
        }
      }

      // ---- SCROLL DISPERSION (radial explosion) ----
      if (easedProgress > 0) {
        const dispersionFactor = easedProgress * 2.5;
        const radialDist = Math.sqrt(baseX * baseX + baseY * baseY + baseZ * baseZ);
        if (radialDist > 0.01) {
          const dirX = baseX / radialDist;
          const dirY = baseY / radialDist;
          const dirZ = baseZ / radialDist;
          vx += dirX * dispersionFactor * 0.02;
          vy += dirY * dispersionFactor * 0.02;
          vz += dirZ * dispersionFactor * 0.02;
        }
      }

      // ---- SPRING BACK TO BASE (when not scrolling/pointer) ----
      const returnSpringK = 0.015;
      const damping = 0.92;

      vx += (baseX - x) * returnSpringK;
      vy += (baseY - y) * returnSpringK;
      vz += (baseZ - z) * returnSpringK;

      vx *= damping;
      vy *= damping;
      vz *= damping;

      // Update position
      x += vx;
      y += vy;
      z += vz;

      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;

      velocities[i3] = vx;
      velocities[i3 + 1] = vy;
      velocities[i3 + 2] = vz;
    }

    // Update particle geometry
    if (particlesGeometry) {
      particlesGeometry.attributes.position.needsUpdate = true;
    }

    // Rotate entire particle cloud slowly
    if (!reduceMotion) {
      particles.rotation.y += 0.00005;
      particles.rotation.x += 0.00002;
    }

    // Update each slab with scroll-driven explosion
    slabs.forEach((data) => {
      const mesh = data.mesh;

      // Explosion offset
      const explodeX = data.explosionVector.x * easedProgress;
      const explodeY = data.explosionVector.y * easedProgress;
      const explodeZ = data.explosionVector.z * easedProgress;

      // Pointer magnetic repulsion
      let repulseX = 0;
      let repulseY = 0;
      let repulseZ = 0;

      if (pointer && !reduceMotion) {
        const dx = mesh.position.x - pointer.x * 0.003;
        const dy = mesh.position.y - pointer.y * 0.003;
        const dist2D = Math.sqrt(dx * dx + dy * dy);
        const influenceRadius = config.pointerInfluence * 0.002;

        if (dist2D < influenceRadius) {
          const force = (1 - dist2D / influenceRadius) * config.pointerForce * 0.0015;
          const angle = Math.atan2(dy, dx);
          repulseX = Math.cos(angle) * force;
          repulseY = Math.sin(angle) * force;
          repulseZ = force * 0.5;
        }
      }

      // Spring physics
      const springK = 0.08;
      const damping = 0.82;

      const targetX = data.basePosition.x + explodeX + repulseX;
      const targetY = data.basePosition.y + explodeY + repulseY;
      const targetZ = data.basePosition.z + explodeZ + repulseZ;

      data.velocity.x += (targetX - mesh.position.x) * springK;
      data.velocity.y += (targetY - mesh.position.y) * springK;
      data.velocity.z += (targetZ - mesh.position.z) * springK;

      data.velocity.x *= damping;
      data.velocity.y *= damping;
      data.velocity.z *= damping;

      mesh.position.x += data.velocity.x;
      mesh.position.y += data.velocity.y;
      mesh.position.z += data.velocity.z;

      // Slab rotation during fragmentation
      if (easedProgress > 0.1) {
        const rotFactor = easedProgress * 0.5;
        mesh.rotation.x += data.rotationSpeed.x * rotFactor;
        mesh.rotation.y += data.rotationSpeed.y * rotFactor;
        mesh.rotation.z += data.rotationSpeed.z * rotFactor;
      }

      // Wireframe follows mesh
      data.wireframe.position.copy(mesh.position);
      data.wireframe.rotation.copy(mesh.rotation);

      // Wireframe opacity based on distance from camera
      const distFromCamera = camera.position.z - mesh.position.z;
      data.wireframeMat.opacity = THREE.MathUtils.clamp(0.6 + 0.4 * (1 - distFromCamera / 20), 0.4, 0.88);
    });

    // Sort slabs by depth for transparency
    slabs.sort((a, b) => b.mesh.position.z - a.mesh.position.z);

    renderer.render(scene, camera);
    animationRef.current = requestAnimationFrame(animate);
  };

  // Initialize on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    initializeScene();

    // ResizeObserver
    const resizeObserver = new ResizeObserver(handleResize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    window.addEventListener('resize', handleResize);

    // Pointer event handlers
    const onMouseMove = (e: MouseEvent) => handlePointerMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    // Pointer events
    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', onMouseMove, { passive: true });
      container.addEventListener('mouseleave', handlePointerLeave);
      container.addEventListener('touchmove', onTouchMove, { passive: true });
      container.addEventListener('touchstart', onTouchStart, { passive: true });
      container.addEventListener('touchend', handlePointerLeave);
    }

    // IntersectionObserver to pause RAF when Hero is out of view
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isPausedRef.current = !entry.isIntersecting;
        });
      },
      { root: null, rootMargin: '0px', threshold: 0 }
    );
    if (container) {
      observer.observe(container);
    }

    // Start animation loop
    animate();

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      if (container) {
        container.removeEventListener('mousemove', onMouseMove);
        container.removeEventListener('mouseleave', handlePointerLeave);
        container.removeEventListener('touchmove', onTouchMove);
        container.removeEventListener('touchstart', onTouchStart);
        container.removeEventListener('touchend', handlePointerLeave);
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      // Cleanup Three.js resources
      rendererRef.current?.dispose();
      sceneRef.current?.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (obj.material instanceof THREE.Material) {
            obj.material.dispose();
          } else if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          }
        }
        if (obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          if (obj.material instanceof THREE.Material) {
            obj.material.dispose();
          }
        }
        if (obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (obj.material instanceof THREE.Material) {
            obj.material.dispose();
          }
        }
      });
    };
  }, [width, height, reduceMotion]);

  // Re-initialize on significant size change
  useEffect(() => {
    if (isInitializedRef.current) {
      handleResize();
    }
  }, [width, height]);

  // Server-side rendering fallback
  if (typeof window === 'undefined') {
    return (
      <div
        ref={containerRef}
        className="relative w-full h-full pointer-events-none"
        style={{ width: '100%', height: '100%' }}
        aria-hidden="true"
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block"
          style={{ touchAction: 'auto', display: 'block' }}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full pointer-events-none"
      style={{ width: '100%', height: '100%' }}
      aria-hidden="true"
      role="img"
      aria-label="Architectural monolith sculpture with particle halo - interactive 3D WebGL"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
        style={{ touchAction: 'auto', display: 'block' }}
      />
      <noscript>
        <div className="absolute inset-0 flex items-center justify-center bg-[#050505]">
          <div className="text-center p-8">
            <svg width="64" height="64" viewBox="0 0 48 48" fill="none" className="mx-auto mb-6 opacity-50" stroke="currentColor" strokeWidth="1.5">
              <circle cx="24" cy="24" r="20" />
              <line x1="24" y1="8" x2="24" y2="40" />
              <line x1="8" y1="24" x2="40" y2="24" />
              <line x1="13" y1="13" x2="35" y2="35" />
              <line x1="35" y1="13" x2="13" y2="35" />
              <rect x="21" y="21" width="6" height="6" rx="1" />
            </svg>
            <p className="font-mono text-xs text-neutral-500 tracking-wider uppercase">
              WebGL required for 3D monolith
            </p>
          </div>
        </div>
      </noscript>
    </div>
  );
}

export default Hero3DMonolith;