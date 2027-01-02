import type { ComponentRef } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { spatialStore } from '../lib/spatialStore';

const LANTERN_COUNT = 68;
const BASTION_CORNERS: [number, number][] = [
  [2.12, 2.12],
  [-2.12, 2.12],
  [2.12, -2.12],
  [-2.12, -2.12],
];

const GATE_POSITIONS: [number, number, number][] = [
  [0, 2.08, 0],
  [0, -2.08, 0],
  [2.08, 0, Math.PI / 2],
  [-2.08, 0, Math.PI / 2],
];

function CitadelDioramaMesh() {
  const groupRef = useRef<THREE.Group>(null);
  const lanternsRef = useRef<THREE.InstancedMesh>(null);
  const spireGlowRef = useRef<THREE.Mesh>(null);
  const camTargetPos = useRef(new THREE.Vector3(0, 4.9, 7.6));

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const lanternSeeds = useMemo(
    () =>
      Array.from({ length: LANTERN_COUNT }, (_, i) => ({
        angle: (i / LANTERN_COUNT) * Math.PI * 2 + (i % 5) * 0.4,
        radius: 0.25 + ((i * 37) % 100) / 70,
        speed: 0.26 + ((i * 19) % 100) / 300,
        phase: (i * 0.618) % 1,
        size: 0.032 + ((i * 13) % 10) * 0.004,
      })),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    // Smooth viewpoint presets (0: Full Vauban Square, 1: Front Gate & Moat, 2: Central Monument)
    const viewIdx = spatialStore.citadelViewIndex;
    if (viewIdx === 0) {
      camTargetPos.current.set(0, 5.1, 7.8);
    } else if (viewIdx === 1) {
      camTargetPos.current.set(2.4, 2.6, 5.6);
    } else {
      camTargetPos.current.set(-1.2, 3.3, 4.4);
    }

    state.camera.position.lerp(camTargetPos.current, dt * 3.2);
    state.camera.lookAt(0, 0.35, 0);

    if (groupRef.current) {
      const targetRotY =
        (spatialStore.reducedMotion ? 0.4 : t * 0.14) + spatialStore.pointerNDC.x * 0.28;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, dt * 3);
    }

    if (spireGlowRef.current && !spatialStore.reducedMotion) {
      const pulse = 1 + Math.sin(t * 2.5) * 0.14;
      spireGlowRef.current.scale.setScalar(pulse);
    }

    if (lanternsRef.current) {
      lanternSeeds.forEach((seed, idx) => {
        const life = spatialStore.reducedMotion ? seed.phase : (t * seed.speed + seed.phase) % 1;
        const y = 0.55 + life * 2.9;
        const sway = Math.sin(t * 1.4 + idx) * 0.12;
        const r = seed.radius * (0.6 + life * 0.8);
        dummy.position.set(
          Math.cos(seed.angle + t * 0.15) * r + sway,
          y,
          Math.sin(seed.angle + t * 0.15) * r
        );
        const fadeScale = seed.size * Math.sin(life * Math.PI);
        dummy.scale.setScalar(Math.max(0.001, fadeScale * 22));
        dummy.updateMatrix();
        lanternsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      lanternsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Warm Ivory Ground Plinth */}
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <boxGeometry args={[6.8, 0.28, 6.8]} />
        <meshStandardMaterial color="#F6F2E8" roughness={0.65} metalness={0.05} />
      </mesh>
      <mesh position={[0, -0.075, 0]}>
        <boxGeometry args={[6.86, 0.03, 6.86]} />
        <meshPhysicalMaterial color="#D4A23A" metalness={0.95} roughness={0.2} envMapIntensity={2} />
      </mesh>

      {/* Reflective Translucent Moat Channel (Hào nước quanh thành) */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[5.8, 0.04, 5.8]} />
        <meshPhysicalMaterial
          color="#DAE8E5"
          roughness={0.08}
          metalness={0.12}
          clearcoat={1}
          envMapIntensity={1.6}
        />
      </mesh>

      {/* Inner Citadel Courtyard Platform */}
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[4.2, 0.14, 4.2]} />
        <meshStandardMaterial color="#FCFBF7" roughness={0.55} />
      </mesh>

      {/* 4 Square Vauban Fortress Curtain Walls */}
      {GATE_POSITIONS.map(([gx, gz, rotY], i) => (
        <group key={`wall-${i}`} position={[gx, 0.28, gz]} rotation={[0, rotY, 0]}>
          {/* Left & Right Curtain Wall Segments flanking arched gate */}
          <mesh position={[-1.2, 0, 0]} castShadow>
            <boxGeometry args={[1.65, 0.36, 0.28]} />
            <meshStandardMaterial color="#EDE5D4" roughness={0.55} />
          </mesh>
          <mesh position={[1.2, 0, 0]} castShadow>
            <boxGeometry args={[1.65, 0.36, 0.28]} />
            <meshStandardMaterial color="#EDE5D4" roughness={0.55} />
          </mesh>
          {/* Golden Rampart Trim */}
          <mesh position={[-1.2, 0.19, 0]}>
            <boxGeometry args={[1.66, 0.03, 0.3]} />
            <meshPhysicalMaterial color="#C79738" metalness={0.92} roughness={0.2} envMapIntensity={2} />
          </mesh>
          <mesh position={[1.2, 0.19, 0]}>
            <boxGeometry args={[1.66, 0.03, 0.3]} />
            <meshPhysicalMaterial color="#C79738" metalness={0.92} roughness={0.2} envMapIntensity={2} />
          </mesh>

          {/* Arched Gate & Curved Vọng Lâu Pavilion Roof */}
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.78, 0.44, 0.34]} />
            <meshStandardMaterial color="#F7F3EA" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.36, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.42, 0.24, 4]} />
            <meshPhysicalMaterial color="#C79738" metalness={0.95} roughness={0.18} envMapIntensity={2.2} />
          </mesh>
          <mesh position={[0, 0.52, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.26, 0.18, 4]} />
            <meshPhysicalMaterial color="#E5BF60" metalness={0.98} roughness={0.14} envMapIntensity={2.4} />
          </mesh>
        </group>
      ))}

      {/* 4 Diamond Corner Bastions (Pháo đài 4 góc kiến trúc Vauban) */}
      {BASTION_CORNERS.map(([bx, bz], i) => (
        <group key={`bastion-${i}`} position={[bx, 0.3, bz]} rotation={[0, Math.PI / 4, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.76, 0.42, 0.76]} />
            <meshStandardMaterial color="#EAE1CE" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[0.8, 0.04, 0.8]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.94} roughness={0.18} envMapIntensity={2.1} />
          </mesh>
        </group>
      ))}

      {/* 4 Axial Golden Walkways converging to Central Memorial */}
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[3.9, 0.02, 0.24]} />
        <meshPhysicalMaterial color="#E2C374" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.24, 0.02, 3.9]} />
        <meshPhysicalMaterial color="#E2C374" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Central Đài Tưởng Niệm & 24K Gold Sacred Flame Spire */}
      <group position={[0, 0.16, 0]}>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.82, 0.94, 0.1, 8]} />
          <meshStandardMaterial color="#FCFBF7" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.56, 0.66, 0.12, 8]} />
          <meshStandardMaterial color="#EFE8D8" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.09, 0.19, 0.56, 8]} />
          <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.4} />
        </mesh>
        {/* Glowing Hoa Đăng / Tâm Nhang Flame */}
        <mesh ref={spireGlowRef} position={[0, 0.86, 0]}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial
            color="#FFE79E"
            emissive="#E5A93B"
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* 68 Rising Golden Hoa Đăng Lantern Particles */}
      <instancedMesh ref={lanternsRef} args={[undefined, undefined, LANTERN_COUNT]}>
        <octahedronGeometry args={[0.04, 0]} />
        <meshStandardMaterial
          color="#FFE8A3"
          emissive="#D99B26"
          emissiveIntensity={1.9}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

export function QuangTriCitadelScene() {
  const containerRef = useRef<ComponentRef<'div'>>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setIsVisible(entries[0].isIntersecting);
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-[360px] w-full overflow-hidden rounded-3xl border border-[#E6DFCE] bg-[#FCFBF7] shadow-[0_24px_60px_-20px_hsl(38_24%_40%_/_0.14)] sm:h-[420px]"
    >
      <Canvas
        frameloop={isVisible ? 'always' : 'never'}
        dpr={[1, 1.5]}
        shadows
        camera={{ position: [0, 5.1, 7.8], fov: 38, near: 0.1, far: 40 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#FCFBF7']} />
        <ambientLight intensity={0.9} color="#FFFDF8" />
        <directionalLight position={[5, 8, 5]} intensity={1.85} color="#FFFDF7" castShadow />
        <pointLight position={[0, 1.8, 0]} intensity={1.8} color="#FFE082" distance={7} />

        <Environment resolution={128}>
          <Lightformer form="rect" intensity={2.8} position={[0, 5, -2]} scale={[10, 4, 1]} color="#FFFDF8" />
          <Lightformer form="ring" intensity={2.0} position={[4, 3, 4]} scale={[4, 4, 1]} color="#F4D37B" />
        </Environment>

        <CitadelDioramaMesh />
      </Canvas>
    </div>
  );
}
