import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshReflectorMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

interface HeroSceneProps {
  isMobile: boolean;
  prefersReducedMotion: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
}

/**
 * Sculpted metallic-gold IGNITIA flame-inspired 3D monolith centerpiece.
 * Uses parametric LatheGeometry profiles + faceted outer ribs + holographic rings.
 */
const FlameCenterpiece: React.FC<{
  isMobile: boolean;
  prefersReducedMotion: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
}> = ({ isMobile, prefersReducedMotion, scrollProgressRef }) => {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const cyanRingRef = useRef<THREE.Mesh>(null);
  const violetRingRef = useRef<THREE.Mesh>(null);
  const pointerTarget = useRef({ x: 0, y: 0 });

  const { outerFlameGeo, innerCoreGeo, trailGeometries } = useMemo(() => {
    // Sculpted flame silhouette profile (LatheGeometry)
    const outerPoints: THREE.Vector2[] = [
      new THREE.Vector2(0.01, -1.55),
      new THREE.Vector2(0.42, -1.42),
      new THREE.Vector2(0.86, -1.05),
      new THREE.Vector2(1.06, -0.52),
      new THREE.Vector2(0.95, 0.05),
      new THREE.Vector2(0.68, 0.62),
      new THREE.Vector2(0.36, 1.18),
      new THREE.Vector2(0.11, 1.66),
      new THREE.Vector2(0.0, 1.92),
    ];
    const outerGeo = new THREE.LatheGeometry(outerPoints, isMobile ? 28 : 48);
    outerGeo.computeVertexNormals();

    const innerPoints: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -1.1),
      new THREE.Vector2(0.34, -0.82),
      new THREE.Vector2(0.54, -0.35),
      new THREE.Vector2(0.44, 0.22),
      new THREE.Vector2(0.22, 0.78),
      new THREE.Vector2(0.0, 1.24),
    ];
    const innerGeo = new THREE.LatheGeometry(innerPoints, isMobile ? 20 : 32);
    innerGeo.computeVertexNormals();

    // Three orbital golden light trail curves
    const curves = [0, 1, 2].map((idx) => {
      const pts: THREE.Vector3[] = [];
      const radius = 2.05 + idx * 0.38;
      const tilt = (idx - 1) * 0.45;
      for (let i = 0; i <= 48; i++) {
        const t = (i / 48) * Math.PI * 2;
        const x = Math.cos(t) * radius;
        const z = Math.sin(t) * radius;
        const y = Math.sin(t * 2 + idx) * 0.55 + Math.cos(t) * tilt;
        pts.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts, true);
      return new THREE.TubeGeometry(curve, isMobile ? 64 : 110, 0.015, 8, true);
    });

    return { outerFlameGeo: outerGeo, innerCoreGeo: innerGeo, trailGeometries: curves };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      outerFlameGeo.dispose();
      innerCoreGeo.dispose();
      trailGeometries.forEach((g) => g.dispose());
    };
  }, [outerFlameGeo, innerCoreGeo, trailGeometries]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef.current;

    pointerTarget.current.x = THREE.MathUtils.lerp(
      pointerTarget.current.x,
      state.pointer.x * 0.35,
      Math.min(1, delta * 3.5)
    );
    pointerTarget.current.y = THREE.MathUtils.lerp(
      pointerTarget.current.y,
      state.pointer.y * 0.22,
      Math.min(1, delta * 3.5)
    );

    if (!prefersReducedMotion) {
      groupRef.current.rotation.y += delta * 0.22;
      groupRef.current.rotation.z = Math.sin(t * 0.5) * 0.04 + pointerTarget.current.x * 0.25;
      groupRef.current.rotation.x = pointerTarget.current.y * 0.28 + scrollP * 0.45;
      groupRef.current.position.y = Math.sin(t * 0.9) * 0.12 + scrollP * 1.4;
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(1, 0.72, Math.min(1, scrollP)));
    }

    if (outerRingRef.current && !prefersReducedMotion) {
      outerRingRef.current.rotation.z = t * 0.18;
      outerRingRef.current.rotation.x = Math.PI / 2.4 + Math.sin(t * 0.4) * 0.08;
    }
    if (cyanRingRef.current && !prefersReducedMotion) {
      cyanRingRef.current.rotation.y = -t * 0.25;
      cyanRingRef.current.rotation.x = Math.PI / 3 + Math.cos(t * 0.35) * 0.12;
    }
    if (violetRingRef.current && !prefersReducedMotion) {
      violetRingRef.current.rotation.z = -t * 0.15;
      violetRingRef.current.rotation.y = t * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.25, 0]}>
      {/* Outer sculpted golden flame monolith (semi-translucent obsidian-gold lattice) */}
      <mesh geometry={outerFlameGeo} scale={[0.92, 1.08, 0.68]}>
        <meshPhysicalMaterial
          color="#D6AC55"
          emissive="#8F6B24"
          emissiveIntensity={0.22}
          metalness={0.94}
          roughness={0.18}
          clearcoat={0.9}
          clearcoatRoughness={0.12}
          wireframe={false}
          transparent
          opacity={0.86}
        />
      </mesh>

      {/* Faceted metallic wireframe shell around the flame */}
      <mesh geometry={outerFlameGeo} scale={[0.98, 1.12, 0.73]}>
        <meshStandardMaterial
          color="#F2D28A"
          emissive="#D6AC55"
          emissiveIntensity={0.38}
          metalness={1}
          roughness={0.1}
          wireframe
          transparent
          opacity={0.26}
        />
      </mesh>

      {/* Inner luminous champagne-gold core */}
      <mesh geometry={innerCoreGeo} position={[0, -0.08, 0]} scale={[0.88, 1.02, 0.62]}>
        <meshStandardMaterial
          color="#FFF3D1"
          emissive="#F2D28A"
          emissiveIntensity={1.25}
          metalness={0.4}
          roughness={0.15}
        />
      </mesh>

      {/* Golden light trails */}
      {trailGeometries.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial
            color={i === 1 ? '#F2D28A' : '#D6AC55'}
            emissive={i === 1 ? '#F2D28A' : '#D6AC55'}
            emissiveIntensity={0.85}
            transparent
            opacity={0.62}
          />
        </mesh>
      ))}

      {/* Floating holographic rings */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[2.55, 0.014, 16, 120]} />
        <meshStandardMaterial
          color="#F2D28A"
          emissive="#D6AC55"
          emissiveIntensity={0.95}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      <mesh ref={cyanRingRef} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[3.05, 0.008, 12, 120]} />
        <meshStandardMaterial
          color="#00D9FF"
          emissive="#00D9FF"
          emissiveIntensity={1.1}
          transparent
          opacity={0.55}
        />
      </mesh>

      <mesh ref={violetRingRef} rotation={[-Math.PI / 3.2, -0.3, 0]}>
        <torusGeometry args={[3.4, 0.008, 12, 120]} />
        <meshStandardMaterial
          color="#8B5CF6"
          emissive="#8B5CF6"
          emissiveIntensity={1.0}
          transparent
          opacity={0.5}
        />
      </mesh>
    </group>
  );
};

/**
 * Floating metallic geometric prisms orbiting in deep background space
 */
const OrbitingGeometrics: React.FC<{ isMobile: boolean; prefersReducedMotion: boolean }> = ({
  isMobile,
  prefersReducedMotion,
}) => {
  const items = useMemo(
    () => [
      { pos: [-4.2, 1.8, -2.5] as [number, number, number], scale: 0.42, accent: '#D6AC55' },
      { pos: [4.5, -1.0, -3.2] as [number, number, number], scale: 0.5, accent: '#F2D28A' },
      { pos: [-3.4, -1.8, -1.8] as [number, number, number], scale: 0.28, accent: '#00D9FF' },
      { pos: [3.6, 2.3, -2.8] as [number, number, number], scale: 0.34, accent: '#8B5CF6' },
      { pos: [0.4, 3.2, -4.6] as [number, number, number], scale: 0.45, accent: '#D6AC55' },
    ],
    []
  );

  const visibleItems = isMobile ? items.slice(0, 3) : items;

  return (
    <group>
      {visibleItems.map((item, idx) => (
        <Float
          key={idx}
          speed={prefersReducedMotion ? 0 : 1.1 + idx * 0.2}
          rotationIntensity={prefersReducedMotion ? 0 : 0.8}
          floatIntensity={prefersReducedMotion ? 0 : 0.65}
        >
          <mesh position={item.pos} scale={item.scale}>
            {idx % 2 === 0 ? <octahedronGeometry args={[1, 0]} /> : <icosahedronGeometry args={[1, 0]} />}
            <meshStandardMaterial
              color="#11121A"
              emissive={item.accent}
              emissiveIntensity={0.45}
              metalness={0.9}
              roughness={0.2}
              wireframe={idx % 2 === 1}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
};

/**
 * Moving distant starfield + metallic dust particles
 */
const MovingStarfield: React.FC<{ isMobile: boolean; prefersReducedMotion: boolean }> = ({
  isMobile,
  prefersReducedMotion,
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const count = isMobile ? 320 : 950;

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#F2D28A'),
      new THREE.Color('#D6AC55'),
      new THREE.Color('#F5F5F5'),
      new THREE.Color('#00D9FF'),
      new THREE.Color('#8B5CF6'),
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 24 - 4;

      const c = i % 9 === 0 ? palette[3] : i % 11 === 0 ? palette[4] : palette[i % 3];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((_, delta) => {
    if (!pointsRef.current || prefersReducedMotion) return;
    pointsRef.current.rotation.y += delta * 0.018;
    pointsRef.current.rotation.x += delta * 0.005;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.055}
        vertexColors
        transparent
        opacity={0.82}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
};

/**
 * Smooth camera rig driven by pointer + scroll progress
 */
const CameraRig: React.FC<{
  prefersReducedMotion: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
}> = ({ prefersReducedMotion, scrollProgressRef }) => {
  const { camera } = useThree();

  useFrame((state, delta) => {
    if (prefersReducedMotion) return;
    const scrollP = scrollProgressRef.current;
    const targetX = state.pointer.x * 0.65;
    const targetY = state.pointer.y * 0.38 + 0.35 - scrollP * 0.6;
    const targetZ = 7.4 - scrollP * 2.2;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, Math.min(1, delta * 2.5));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, Math.min(1, delta * 2.5));
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, Math.min(1, delta * 2.5));
    camera.lookAt(0, 0.25, 0);
  });

  return null;
};

export const Hero3DScene: React.FC<HeroSceneProps> = ({
  isMobile,
  prefersReducedMotion,
  scrollProgressRef,
}) => {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.35] : [1, 1.8]}
      camera={{ position: [0, 0.35, 7.4], fov: 46, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <color attach="background" args={['#08090D']} />
      <fogExp2 attach="fog" args={['#08090D', 0.052]} />

      {/* Volumetric-feel ambient & rim lighting */}
      <ambientLight intensity={0.35} color="#11121A" />
      <pointLight position={[0, 1.4, 2.2]} intensity={3.4} distance={14} color="#F2D28A" />
      <pointLight position={[4.5, 2.5, -2]} intensity={2.0} distance={16} color="#D6AC55" />
      <pointLight position={[-4.5, -0.5, -1.5]} intensity={1.6} distance={14} color="#00D9FF" />
      <pointLight position={[3.8, 3.2, -3.5]} intensity={1.5} distance={15} color="#8B5CF6" />
      <spotLight
        position={[0, 7, 3]}
        angle={0.45}
        penumbra={0.9}
        intensity={2.2}
        color="#F2D28A"
      />

      <CameraRig prefersReducedMotion={prefersReducedMotion} scrollProgressRef={scrollProgressRef} />

      <FlameCenterpiece
        isMobile={isMobile}
        prefersReducedMotion={prefersReducedMotion}
        scrollProgressRef={scrollProgressRef}
      />

      <OrbitingGeometrics isMobile={isMobile} prefersReducedMotion={prefersReducedMotion} />
      <MovingStarfield isMobile={isMobile} prefersReducedMotion={prefersReducedMotion} />

      {/* Floating metallic sparkles around centerpiece */}
      <Sparkles
        count={isMobile ? 35 : 85}
        scale={[7, 5, 5]}
        size={isMobile ? 2.2 : 2.8}
        speed={prefersReducedMotion ? 0 : 0.35}
        opacity={0.75}
        color="#F2D28A"
      />

      {/* Reflective dark obsidian floor */}
      {!isMobile ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.35, 0]}>
          <planeGeometry args={[42, 42]} />
          <MeshReflectorMaterial
            blur={[260, 80]}
            resolution={512}
            mixBlur={0.9}
            mixStrength={22}
            roughness={0.55}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#090A10"
            metalness={0.82}
            mirror={0.45}
          />
        </mesh>
      ) : (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.35, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#0A0B12" metalness={0.85} roughness={0.35} />
        </mesh>
      )}
    </Canvas>
  );
};
