'use client';

import { useRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface Hero3DMonolithProps {
  reduceMotion?: boolean;
  /** When true, renders as fixed full-viewport canvas that glides on scroll */
  fullViewport?: boolean;
  className?: string;
}

interface RingData {
  mesh: THREE.Mesh;
  edges: THREE.LineSegments;
  baseRotation: THREE.Euler;
  rotationSpeed: THREE.Vector3;
  tilt: THREE.Euler;
}

interface SatelliteData {
  mesh: THREE.Mesh;
  baseAngle: number;
  radius: number;
  pulsePhase: number;
  orbitSpeed: number;
}

export function Hero3DMonolith({ reduceMotion = false, fullViewport = false, className = '' }: Hero3DMonolithProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sculptureRef = useRef<THREE.Group | null>(null);
  const coreRef = useRef<THREE.Mesh | null>(null);
  const coreEdgesRef = useRef<THREE.LineSegments | null>(null);
  const ringsRef = useRef<RingData[]>([]);
  const satellitesRef = useRef<SatelliteData[]>([]);
  const timeRef = useRef(0);
  const isPausedRef = useRef(false);
  const scrollYRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const isInitializedRef = useRef(false);

  // Configuration - fullViewport mode uses different defaults for page-wide glide
  const config = useMemo(() => ({
    coreRadius: 1.1,
    corePosition: new THREE.Vector3(0, 0.2, 0),
    cameraZ: 8.4,
    fov: 35,
    maxScrollProgress: fullViewport ? document.documentElement.scrollHeight - window.innerHeight : window.innerHeight,
    pointerInfluence: 1,
    tiltMax: THREE.MathUtils.degToRad(18),
    // Full viewport glide parameters
    glideXRange: 1.8,  // Max X offset in world units
    glideYRange: 0.6,  // Max Y offset in world units
    glideZRange: 0.8,  // Z movement for depth
    ringConfigs: [
      { radius: 1.62, tube: 0.035, radialSegments: 16, tubularSegments: 120, tilt: new THREE.Euler(0.48, 0.25, 0), speed: new THREE.Vector3(0.0008, 0.0005, 0.0003) },
      { radius: 2.02, tube: 0.025, radialSegments: 16, tubularSegments: 120, tilt: new THREE.Euler(-0.55, 0.4, 0.3), speed: new THREE.Vector3(-0.0006, -0.0004, 0.0007) },
      { radius: 2.42, tube: 0.015, radialSegments: 12, tubularSegments: 120, tilt: new THREE.Euler(0.2, -0.6, 0.5), speed: new THREE.Vector3(0.0004, -0.0007, -0.0005) },
    ],
    satelliteCount: 12,
    satelliteRadius: 0.085,
    satelliteOrbitRadius: 2.42,
  }), [fullViewport]);

  // Initialize Three.js scene
  const initializeScene = () => {
    const container = containerRef.current;
    if (!container || !canvasRef.current) return;

    const rect = container.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    // Renderer - studio quality, NoToneMapping for crisp architectural look
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.NoToneMapping;
    rendererRef.current = renderer;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera - PerspectiveCamera(35, width/height, 0.1, 100) at (0, 0.1, 8.4)
    const camera = new THREE.PerspectiveCamera(config.fov, w / h, 0.1, 100);
    camera.position.set(0, 0.1, config.cameraZ);
    camera.lookAt(0, 0.2, 0);
    cameraRef.current = camera;

    // Studio Lighting - 3 strong studio lights for high-contrast faceted crystal
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.1);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.5);
    dirLight1.position.set(6, 8, 7);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xffffff, 1.6);
    dirLight2.position.set(-6, -4, 5);
    scene.add(dirLight2);

    // Sculpture group - centered at (0, 0.2, 0)
    const sculpture = new THREE.Group();
    sculpture.position.copy(config.corePosition);
    scene.add(sculpture);
    sculptureRef.current = sculpture;

    // ============ CENTRAL FACETED CRYSTAL CORE ============
    // IcosahedronGeometry(1.1, 1) with high-contrast faceted crystal/chrome material
    const coreGeometry = new THREE.IcosahedronGeometry(config.coreRadius, 1);
    const coreMaterial = new THREE.MeshStandardMaterial({
      color: fullViewport ? 0x585858 : 0x7a7a7a,
      roughness: fullViewport ? 0.62 : 0.25,
      metalness: fullViewport ? 0.25 : 0.65,
      flatShading: true,
    });

    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    sculpture.add(core);
    coreRef.current = core;

    // Crisp #FFFFFF EdgesGeometry wireframe lines (opacity: 0.75)
    const coreEdgesGeometry = new THREE.EdgesGeometry(coreGeometry);
    const coreEdgesMaterial = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.75,
    });
    const coreEdges = new THREE.LineSegments(coreEdgesGeometry, coreEdgesMaterial);
    core.add(coreEdges);
    coreEdgesRef.current = coreEdges;

    // ============ 3 INTERLOCKING COUNTER-ROTATING GYROSCOPE RINGS ============
    const rings: RingData[] = [];
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: fullViewport ? 0x585858 : 0x7a7a7a,
      roughness: fullViewport ? 0.62 : 0.25,
      metalness: fullViewport ? 0.25 : 0.65,
      flatShading: true,
    });
    const ringEdgesMaterial = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.75,
    });

    config.ringConfigs.forEach((ringConfig) => {
      const ringGeometry = new THREE.TorusGeometry(
        ringConfig.radius,
        ringConfig.tube,
        ringConfig.radialSegments,
        ringConfig.tubularSegments
      );

      const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial.clone());
      ringMesh.rotation.copy(ringConfig.tilt);
      sculpture.add(ringMesh);

      const ringEdgesGeometry = new THREE.EdgesGeometry(ringGeometry);
      const ringEdges = new THREE.LineSegments(ringEdgesGeometry, ringEdgesMaterial.clone());
      ringEdges.rotation.copy(ringConfig.tilt);
      ringMesh.add(ringEdges);

      rings.push({
        mesh: ringMesh,
        edges: ringEdges,
        baseRotation: new THREE.Euler().copy(ringConfig.tilt),
        rotationSpeed: ringConfig.speed.clone(),
        tilt: ringConfig.tilt.clone(),
      });
    });
    ringsRef.current = rings;

    // ============ 12 ORBITING ARCHITECTURAL PRISM SATELLITES ============
    const satellites: SatelliteData[] = [];
    const satelliteGeometry = new THREE.OctahedronGeometry(config.satelliteRadius, 0);
    const satelliteMaterial = new THREE.MeshStandardMaterial({
      color: fullViewport ? 0x585858 : 0x7a7a7a,
      roughness: fullViewport ? 0.62 : 0.25,
      metalness: fullViewport ? 0.25 : 0.65,
      flatShading: true,
    });
    const satelliteEdgesMaterial = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.75,
    });

    for (let i = 0; i < config.satelliteCount; i++) {
      const baseAngle = (i / config.satelliteCount) * Math.PI * 2;
      const satellite = new THREE.Mesh(satelliteGeometry, satelliteMaterial.clone());

      // Crisp #FFFFFF EdgesGeometry wireframe lines for each satellite
      const satelliteEdgesGeometry = new THREE.EdgesGeometry(satelliteGeometry);
      const satelliteEdges = new THREE.LineSegments(satelliteEdgesGeometry, satelliteEdgesMaterial.clone());
      satellite.add(satelliteEdges);

      // Initial position on outer ring
      satellite.position.set(
        Math.cos(baseAngle) * config.satelliteOrbitRadius,
        0,
        Math.sin(baseAngle) * config.satelliteOrbitRadius
      );

      // Random initial rotation
      satellite.rotation.set(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );

      sculpture.add(satellite);

      satellites.push({
        mesh: satellite,
        baseAngle,
        radius: config.satelliteOrbitRadius,
        pulsePhase: Math.random() * Math.PI * 2,
        orbitSpeed: 0.00015 + Math.random() * 0.0001, // Varied orbital speeds
      });
    }
    satellitesRef.current = satellites;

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  };

  // Pointer handlers
  const handlePointerMove = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    // Normalize to -1 to 1
    pointerRef.current.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.y = -(((clientY - rect.top) / rect.height) * 2 - 1);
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
    const sculpture = sculptureRef.current;
    const core = coreRef.current;
    const coreEdges = coreEdgesRef.current;
    const rings = ringsRef.current;
    const satellites = satellitesRef.current;

    if (!renderer || !scene || !camera || !sculpture || !core || !rings.length || !satellites.length) {
      animationRef.current = requestAnimationFrame(animate);
      return;
    }

    timeRef.current += 1 / 60;
    const t = timeRef.current;

    // Scroll progress from window.scrollY (passive read, zero React state)
    const scrollY = window.scrollY;
    scrollYRef.current = scrollY;
    const scrollProgress = Math.min(1, scrollY / config.maxScrollProgress);
    const easedProgress = 1 - Math.pow(1 - scrollProgress, 3); // Cubic ease-out

    // Full viewport glide: sculpture moves diagonally across page on scroll
    if (fullViewport && !reduceMotion) {
      // X: 0 -> +1.8 -> -1.8 -> +1.2 (diagonal glide pattern)
      const glideX = Math.sin(scrollProgress * Math.PI * 2.5) * config.glideXRange * 0.8;
      const glideX2 = Math.sin(scrollProgress * Math.PI * 1.5 + Math.PI * 0.3) * config.glideXRange * 0.5;
      const glideXTotal = glideX + glideX2;

      // Y: subtle vertical movement
      const glideY = Math.sin(scrollProgress * Math.PI * 1.8) * config.glideYRange;

      // Z: depth movement for parallax feel
      const glideZ = Math.sin(scrollProgress * Math.PI * 2) * config.glideZRange;

      // Apply glide to sculpture position
      sculpture.position.x = THREE.MathUtils.lerp(sculpture.position.x, glideXTotal, 0.05);
      sculpture.position.y = THREE.MathUtils.lerp(sculpture.position.y, config.corePosition.y + glideY, 0.05);
      sculpture.position.z = THREE.MathUtils.lerp(sculpture.position.z, config.corePosition.z + glideZ, 0.05);

      // Additional rotation based on scroll for dynamic feel
      sculpture.rotation.x += 0.0001 * (1 + scrollProgress * 2);
      sculpture.rotation.y += 0.00015 * (1 + scrollProgress * 1.5);
      sculpture.rotation.z += 0.00008 * (1 + scrollProgress);
    }

    // Pointer interaction - tilt entire sculpture ±18°
    const pointer = pointerRef.current;
    let targetTiltX = 0;
    let targetTiltY = 0;

    if (pointer && !reduceMotion) {
      targetTiltX = THREE.MathUtils.clamp(
        pointer.y * config.tiltMax,
        -config.tiltMax,
        config.tiltMax
      );
      targetTiltY = THREE.MathUtils.clamp(
        pointer.x * config.tiltMax,
        -config.tiltMax,
        config.tiltMax
      );
    }

    // Smooth sculpture tilt interpolation
    sculpture.rotation.x += (targetTiltX - sculpture.rotation.x) * 0.05;
    sculpture.rotation.y += (targetTiltY - sculpture.rotation.y) * 0.05;

    // Subtle idle rotation when no pointer interaction
    if (Math.abs(pointer.x) < 0.01 && Math.abs(pointer.y) < 0.01 && !reduceMotion) {
      sculpture.rotation.y += 0.00015;
      sculpture.rotation.x += 0.00008;
    }

    // ============ ANIMATE CENTRAL CORE ============
    // Slowly rotating on X/Y axes
    if (!reduceMotion) {
      core.rotation.x += 0.00025;
      core.rotation.y += 0.00035;
      core.rotation.z += 0.00015;
    }
    // Core edges follow core rotation
    if (coreEdges) {
      coreEdges.rotation.copy(core.rotation);
    }

    // ============ ANIMATE 3 GYROSCOPE RINGS ============
    rings.forEach((ringData) => {
      if (!reduceMotion) {
        // Counter-rotating at distinct harmonic speeds
        ringData.mesh.rotation.x += ringData.rotationSpeed.x;
        ringData.mesh.rotation.y += ringData.rotationSpeed.y;
        ringData.mesh.rotation.z += ringData.rotationSpeed.z;
      }
      // Edges follow mesh rotation
      ringData.edges.rotation.copy(ringData.mesh.rotation);
    });

    // ============ ANIMATE 12 ORBITING SATELLITES ============
    satellites.forEach((sat, _i) => {
      if (!reduceMotion) {
        // Orbital motion around Y axis
        sat.baseAngle += sat.orbitSpeed;

        // Calculate orbital position
        const orbitX = Math.cos(sat.baseAngle) * sat.radius;
        const orbitZ = Math.sin(sat.baseAngle) * sat.radius;

        // Gentle vertical oscillation
        const verticalOffset = Math.sin(t * 0.0008 + sat.pulsePhase) * 0.3;

        // Scroll-driven radial dispersion
        let currentRadius = sat.radius;
        if (easedProgress > 0) {
          currentRadius = THREE.MathUtils.lerp(sat.radius, sat.radius * 2.8, easedProgress);
          const disperseX = Math.cos(sat.baseAngle) * currentRadius;
          const disperseZ = Math.sin(sat.baseAngle) * currentRadius;
          sat.mesh.position.x = disperseX;
          sat.mesh.position.z = disperseZ;
        } else {
          sat.mesh.position.x = orbitX;
          sat.mesh.position.z = orbitZ;
        }
        sat.mesh.position.y = verticalOffset;

        // Gentle pulse scale
        const pulseScale = 1 + Math.sin(t * 0.003 + sat.pulsePhase) * 0.08;
        sat.mesh.scale.setScalar(pulseScale);

        // Slow self-rotation
        sat.mesh.rotation.x += 0.0004;
        sat.mesh.rotation.y += 0.0006;
        sat.mesh.rotation.z += 0.0002;
      }
    });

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

    // Pointer events on container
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
      });
    };
  }, [reduceMotion]);

  // Re-initialize on significant size change
  useEffect(() => {
    if (isInitializedRef.current) {
      handleResize();
    }
  }, []);

  // Server-side rendering fallback
  if (typeof window === 'undefined') {
    return (
      <div
        ref={containerRef}
        className={`relative w-full h-full pointer-events-none ${className || ''}`}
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
      className={`relative w-full h-full pointer-events-none ${className || ''}`}
      style={{ width: '100%', height: '100%' }}
      aria-hidden="true"
      role="img"
      aria-label="Kinetic architectural gyroscope sculpture - interactive 3D WebGL"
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
              WebGL required for 3D gyroscope sculpture
            </p>
          </div>
        </div>
      </noscript>
    </div>
  );
}

export default Hero3DMonolith;