import type { ComponentRef } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { spatialStore } from '../lib/spatialStore';

const PACKET_COUNT = 66;
const EMBEDDING_COORDS: [number, number, number][] = [];
for (let x = -1; x <= 1; x += 1) {
  for (let y = -1; y <= 1; y += 1) {
    for (let z = -1; z <= 1; z += 1) {
      EMBEDDING_COORDS.push([x * 0.34, y * 0.34, z * 0.34]);
    }
  }
}

function RagPipelineMesh() {
  const scannerBarRef = useRef<THREE.Mesh>(null);
  const vectorCubeRef = useRef<THREE.Group>(null);
  const agentCoreRef = useRef<THREE.Group>(null);
  const outputMonolithRef = useRef<THREE.Mesh>(null);
  const packetsRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const curves = useMemo(() => {
    const p0 = new THREE.Vector3(-3.75, 0, 0);
    const p1 = new THREE.Vector3(-1.25, 0, 0);
    const p2 = new THREE.Vector3(1.25, 0, 0);
    const p3 = new THREE.Vector3(3.75, 0, 0);
    return [
      new THREE.QuadraticBezierCurve3(p0, new THREE.Vector3(-2.5, 0.95, 0.3), p1),
      new THREE.QuadraticBezierCurve3(p1, new THREE.Vector3(0, -0.85, 0.35), p2),
      new THREE.QuadraticBezierCurve3(p2, new THREE.Vector3(2.5, 0.95, -0.25), p3),
    ];
  }, []);

  const tubeGeometries = useMemo(
    () => curves.map((curve) => new THREE.TubeGeometry(curve, 36, 0.024, 10, false)),
    [curves]
  );

  useEffect(() => {
    return () => {
      tubeGeometries.forEach((g) => g.dispose());
    };
  }, [tubeGeometries]);

  const packetSeeds = useMemo(
    () =>
      Array.from({ length: PACKET_COUNT }, (_, i) => ({
        curveIdx: i % 3,
        offset: (i / PACKET_COUNT) * 3,
        speed: 0.28 + ((i * 17) % 10) * 0.015,
      })),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const surgeAge = performance.now() - spatialStore.ragSurgeTimestamp;
    const isSurging = surgeAge >= 0 && surgeAge < 3200;
    const speedMultiplier = isSurging ? 2.8 : 1.0;

    if (scannerBarRef.current && !spatialStore.reducedMotion) {
      scannerBarRef.current.position.y = Math.sin(t * 2.2 * speedMultiplier) * 0.42;
    }

    if (vectorCubeRef.current && !spatialStore.reducedMotion) {
      vectorCubeRef.current.rotation.y = t * 0.42 * speedMultiplier;
      vectorCubeRef.current.rotation.x = Math.sin(t * 0.5) * 0.22;
    }

    if (agentCoreRef.current && !spatialStore.reducedMotion) {
      agentCoreRef.current.rotation.y = -t * 0.85 * speedMultiplier;
      agentCoreRef.current.rotation.z = t * 0.45 * speedMultiplier;
      const targetS = isSurging ? 1.18 : 1.0;
      agentCoreRef.current.scale.setScalar(THREE.MathUtils.lerp(agentCoreRef.current.scale.x, targetS, dt * 6));
    }

    if (outputMonolithRef.current) {
      const pulse = isSurging ? 1 + Math.sin(t * 8) * 0.08 : 1;
      outputMonolithRef.current.scale.setScalar(THREE.MathUtils.lerp(outputMonolithRef.current.scale.x, pulse, dt * 6));
    }

    if (packetsRef.current) {
      packetSeeds.forEach((seed, idx) => {
        const u = spatialStore.reducedMotion
          ? seed.offset % 1
          : (seed.offset + t * seed.speed * speedMultiplier) % 1;
        const pt = curves[seed.curveIdx]!.getPointAt(u);
        dummy.position.copy(pt);
        const s = isSurging ? 1.45 : 1.0;
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        packetsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      packetsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Station 01: Document Ingestion & Golden Laser Scanner */}
      <group position={[-3.75, 0, 0]}>
        {[-0.22, 0, 0.22].map((yPos, idx) => (
          <mesh key={`doc-${idx}`} position={[0, yPos, idx * 0.04 - 0.04]}>
            <boxGeometry args={[0.92, 0.1, 0.72]} />
            <meshPhysicalMaterial color="#FCFBF7" roughness={0.22} clearcoat={0.8} />
          </mesh>
        ))}
        <mesh ref={scannerBarRef}>
          <boxGeometry args={[1.15, 0.035, 0.88]} />
          <meshStandardMaterial
            color="#FFE79E"
            emissive="#D4A23A"
            emissiveIntensity={1.9}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Station 02: 3D Vector Embeddings Lattice (27 nodes) */}
      <group ref={vectorCubeRef} position={[-1.25, 0, 0]}>
        {EMBEDDING_COORDS.map(([x, y, z], idx) => (
          <mesh key={`vec-${idx}`} position={[x, y, z]}>
            <sphereGeometry args={[0.075, 14, 14]} />
            {idx % 3 === 0 ? (
              <meshPhysicalMaterial color="#D4A23A" metalness={0.95} roughness={0.14} envMapIntensity={2.2} />
            ) : (
              <meshPhysicalMaterial color="#FAF7F0" roughness={0.18} clearcoat={1} />
            )}
          </mesh>
        ))}
      </group>

      {/* Station 03: Autonomous AI Agent / LLM Synthesis Core */}
      <group ref={agentCoreRef} position={[1.25, 0, 0]}>
        <mesh>
          <octahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial
            color="#FFE599"
            emissive="#C79738"
            emissiveIntensity={1.4}
            metalness={0.92}
            roughness={0.14}
          />
        </mesh>
        <mesh rotation={[0.6, 0.3, 0]}>
          <torusGeometry args={[0.66, 0.035, 16, 64]} />
          <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.3} />
        </mesh>
        <mesh rotation={[-0.6, 0.8, 0.4]}>
          <torusGeometry args={[0.82, 0.025, 16, 64]} />
          <meshPhysicalMaterial color="#F4EFE4" roughness={0.2} clearcoat={1} />
        </mesh>
      </group>

      {/* Station 04: Grounded Standardized Output Slab */}
      <group position={[3.75, 0, 0]}>
        <mesh ref={outputMonolithRef}>
          <boxGeometry args={[0.72, 1.1, 0.16]} />
          <meshPhysicalMaterial color="#D4A23A" metalness={0.94} roughness={0.18} clearcoat={1} envMapIntensity={2.2} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <planeGeometry args={[0.58, 0.94]} />
          <meshStandardMaterial color="#FCFBF7" roughness={0.35} />
        </mesh>
      </group>

      {/* Golden Bézier Data Streams */}
      {tubeGeometries.map((geom, idx) => (
        <mesh key={`tube-${idx}`} geometry={geom}>
          <meshStandardMaterial color="#E6D2A2" metalness={0.6} roughness={0.3} transparent opacity={0.65} />
        </mesh>
      ))}

      {/* 66 Flowing Data Packet Spheres */}
      <instancedMesh ref={packetsRef} args={[undefined, undefined, PACKET_COUNT]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshStandardMaterial
          color="#FFE79E"
          emissive="#D49B27"
          emissiveIntensity={2.1}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

export function RagPipelineScene() {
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
      className="h-[260px] w-full overflow-hidden rounded-3xl border border-[#E6DFCE] bg-[#FCFBF7] shadow-[0_24px_60px_-20px_hsl(38_24%_40%_/_0.14)] sm:h-[320px]"
    >
      <Canvas
        frameloop={isVisible ? 'always' : 'never'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.45, 7.6], fov: 36, near: 0.1, far: 30 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#FCFBF7']} />
        <ambientLight intensity={0.95} color="#FFFDF8" />
        <directionalLight position={[4, 7, 5]} intensity={1.8} color="#FFFDF7" />
        <directionalLight position={[-4, -2, 3]} intensity={0.9} color="#F2D078" />

        <Environment resolution={128}>
          <Lightformer form="rect" intensity={2.6} position={[0, 4, -2]} scale={[12, 4, 1]} color="#FFFDF8" />
          <Lightformer form="ring" intensity={2.1} position={[4, 2, 4]} scale={[4, 4, 1]} color="#F4D37B" />
        </Environment>

        <RagPipelineMesh />
      </Canvas>
    </div>
  );
}
