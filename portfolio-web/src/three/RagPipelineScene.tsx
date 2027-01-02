import type { ComponentRef } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, MeshTransmissionMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { spatialStore } from '../lib/spatialStore';

const PACKET_COUNT = 150;
const STATION_X: [number, number, number, number] = [-3.9, -1.3, 1.3, 3.9];
const FIBONACCI_NODE_COUNT = 40;

const FLOOR_GRID_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Branchless radial telemetry grid + sweep fade smoothly onto #FAF7F0 without square seams
const FLOOR_GRID_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSurge;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * vec2(14.5, 7.6);
    float dist = length(centered * vec2(0.72, 1.15));
    float radialFade = smoothstep(5.4, 1.6, dist);

    vec2 grid = abs(fract(centered * 1.4 - 0.5) - 0.5) / fwidth(centered * 1.4);
    float line = 1.0 - min(min(grid.x, grid.y), 1.0);

    float ring = smoothstep(0.06, 0.0, abs(fract(dist * 0.55 - uTime * 0.28) - 0.5) - 0.015);
    vec3 goldColor = mix(vec3(0.78, 0.62, 0.28), vec3(0.95, 0.80, 0.40), ring * 0.65 + uSurge * 0.35);

    float alpha = (line * 0.22 + ring * (0.20 + uSurge * 0.22)) * radialFade;
    gl_FragColor = vec4(goldColor, alpha);
  }
`;

const CONDUIT_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Custom shader for light-theme braided fiber-optic data conduits
const CONDUIT_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uPhase;
  uniform float uActiveBoost;
  varying vec2 vUv;

  void main() {
    float wavePrimary = 0.5 + 0.5 * sin(vUv.x * 22.0 - uTime * uSpeed + uPhase);
    float pulse = pow(wavePrimary, 3.2);
    float secondary = pow(0.5 + 0.5 * cos(vUv.x * 40.0 - uTime * (uSpeed * 1.45) - uPhase), 4.0);
    float energy = clamp(pulse + secondary * 0.65, 0.0, 1.0);

    vec3 deepBronze = vec3(0.46, 0.32, 0.09);
    vec3 goldTone = vec3(0.84, 0.63, 0.21);
    vec3 ivorySpark = vec3(1.0, 0.96, 0.84);

    vec3 col = mix(deepBronze, goldTone, 0.35 + energy * 0.65);
    col = mix(col, ivorySpark, smoothstep(0.68, 1.0, energy) * (0.65 + uActiveBoost * 0.35));

    float alpha = 0.62 + energy * 0.36;
    gl_FragColor = vec4(col, alpha);
  }
`;

function buildFibonacciSpherePoints(count: number, radius: number): [number, number, number][] {
  const pts: [number, number, number][] = [];
  const goldenRatio = (1 + Math.sqrt(5)) / 2;
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = (2 * Math.PI * i) / goldenRatio;
    pts.push([Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius]);
  }
  return pts;
}

function buildSynapticEdges(nodes: [number, number, number][]): THREE.BufferGeometry {
  const verts: number[] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i]!;
      const b = nodes[j]!;
      const dx = a[0] - b[0];
      const dy = a[1] - b[1];
      const dz = a[2] - b[2];
      const distSq = dx * dx + dy * dy + dz * dz;
      if (distSq < 0.24) {
        verts.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      }
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  return geom;
}

function StationPlinth({
  x,
  isFocused,
}: {
  x: number;
  isFocused: boolean;
}) {
  return (
    <group position={[x, -0.96, 0]}>
      {/* Machined Obsidian Plinth */}
      <mesh receiveShadow>
        <cylinderGeometry args={[0.74, 0.84, 0.3, 36]} />
        <meshPhysicalMaterial
          color="#1C1A17"
          metalness={0.45}
          roughness={0.28}
          clearcoat={0.6}
        />
      </mesh>
      {/* Brushed 24K Gold Top Collar */}
      <mesh position={[0, 0.155, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.028, 14, 48]} />
        <meshPhysicalMaterial
          color="#D4A23A"
          metalness={0.96}
          roughness={0.14}
          envMapIntensity={2.4}
        />
      </mesh>
      {/* Brushed 24K Gold Base Trim */}
      <mesh position={[0, -0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.84, 0.022, 12, 48]} />
        <meshPhysicalMaterial color="#B88729" metalness={0.94} roughness={0.2} />
      </mesh>
      {/* Warm Ivory Top Disc */}
      <mesh position={[0, 0.152, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.69, 36]} />
        <meshStandardMaterial
          color={isFocused ? '#FFF4CE' : '#F4EFE4'}
          emissive={isFocused ? '#D4A23A' : '#000000'}
          emissiveIntensity={isFocused ? 0.35 : 0}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

function RagReactorMesh() {
  const scannerRingOneRef = useRef<THREE.Mesh>(null);
  const scannerRingTwoRef = useRef<THREE.Mesh>(null);
  const tokenOrbitRef = useRef<THREE.Group>(null);
  const vectorSphereRef = useRef<THREE.Group>(null);
  const searchRingRef = useRef<THREE.Mesh>(null);
  const agentCrystalRef = useRef<THREE.Group>(null);
  const agentSatellitesRef = useRef<THREE.Group>(null);
  const monolithCoreRef = useRef<THREE.Group>(null);
  const outputPulseRingRef = useRef<THREE.Mesh>(null);
  const packetsRef = useRef<THREE.InstancedMesh>(null);

  const camTargetPos = useRef(new THREE.Vector3(0, 1.85, 8.2));
  const camTargetLook = useRef(new THREE.Vector3(0, -0.05, 0));
  const currentLook = useRef(new THREE.Vector3(0, -0.05, 0));

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempPt = useMemo(() => new THREE.Vector3(), []);
  const tempNextPt = useMemo(() => new THREE.Vector3(), []);

  const vectorNodes = useMemo(() => buildFibonacciSpherePoints(FIBONACCI_NODE_COUNT, 0.62), []);
  const synapticGeometry = useMemo(() => buildSynapticEdges(vectorNodes), [vectorNodes]);

  // 15 braided fiber-optic curves (3 hops x 5 twisted strands each)
  const curves = useMemo(() => {
    const result: { curve: THREE.CatmullRomCurve3; hop: number; strand: number }[] = [];
    for (let hop = 0; hop < 3; hop += 1) {
      const xStart = STATION_X[hop]!;
      const xEnd = STATION_X[hop + 1]!;
      for (let strand = 0; strand < 5; strand += 1) {
        const strandAngle = (strand / 5) * Math.PI * 2;
        const yArc = Math.sin(strandAngle) * 0.42 + (strand === 0 ? 0.52 : -0.18);
        const zArc = Math.cos(strandAngle) * 0.52;
        const q1x = THREE.MathUtils.lerp(xStart, xEnd, 0.33);
        const q2x = THREE.MathUtils.lerp(xStart, xEnd, 0.67);
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(xStart, 0, 0),
          new THREE.Vector3(q1x, yArc * 0.9, zArc * 0.95),
          new THREE.Vector3(q2x, -yArc * 0.55 + 0.18, -zArc * 0.85),
          new THREE.Vector3(xEnd, 0, 0),
        ]);
        result.push({ curve, hop, strand });
      }
    }
    return result;
  }, []);

  const tubeGeometries = useMemo(
    () => curves.map((item) => new THREE.TubeGeometry(item.curve, 52, 0.022, 8, false)),
    [curves]
  );

  const floorMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FLOOR_GRID_VERT,
        fragmentShader: FLOOR_GRID_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uSurge: { value: 0 },
        },
      }),
    []
  );

  const conduitMaterials = useMemo(
    () =>
      curves.map(
        (item, idx) =>
          new THREE.ShaderMaterial({
            vertexShader: CONDUIT_VERT,
            fragmentShader: CONDUIT_FRAG,
            transparent: true,
            depthWrite: false,
            uniforms: {
              uTime: { value: 0 },
              uSpeed: { value: 4.5 + (item.strand % 3) * 0.9 },
              uPhase: { value: idx * 0.95 },
              uActiveBoost: { value: 0 },
            },
          })
      ),
    [curves]
  );

  useEffect(() => {
    return () => {
      synapticGeometry.dispose();
      tubeGeometries.forEach((g) => g.dispose());
      floorMaterial.dispose();
      conduitMaterials.forEach((m) => m.dispose());
    };
  }, [synapticGeometry, tubeGeometries, floorMaterial, conduitMaterials]);

  const packetSeeds = useMemo(
    () =>
      Array.from({ length: PACKET_COUNT }, (_, i) => ({
        curveIdx: i % curves.length,
        offset: (i / PACKET_COUNT) * 5.0,
        speed: 0.34 + ((i * 17) % 10) * 0.022,
        scaleBase: 0.8 + ((i * 11) % 6) * 0.14,
      })),
    [curves.length]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const surgeAge = performance.now() - spatialStore.ragSurgeTimestamp;
    const isSurging = surgeAge >= 0 && surgeAge < 3400;
    const surgeFactor = isSurging ? Math.sin((surgeAge / 3400) * Math.PI) : 0;
    const speedMultiplier = 1 + surgeFactor * 2.2;
    const activeStage = spatialStore.activeRagStage;

    // Camera fly-to inspection on clicked stage or full 4-station overview
    const px = spatialStore.pointerNDC.x;
    const py = spatialStore.pointerNDC.y;
    if (activeStage >= 0 && activeStage <= 3) {
      const sx = STATION_X[activeStage]!;
      camTargetPos.current.set(sx * 0.85 + px * 0.35, 1.08 - py * 0.18, 4.75);
      camTargetLook.current.set(sx, 0.02, 0);
    } else {
      camTargetPos.current.set(px * 0.45, 1.88 - py * 0.2, 8.2);
      camTargetLook.current.set(0, -0.05, 0);
    }

    state.camera.position.lerp(camTargetPos.current, dt * 4.5);
    currentLook.current.lerp(camTargetLook.current, dt * 5.0);
    state.camera.lookAt(currentLook.current);

    // Update shaders
    floorMaterial.uniforms.uTime!.value = t;
    floorMaterial.uniforms.uSurge!.value = surgeFactor;

    conduitMaterials.forEach((mat, idx) => {
      mat.uniforms.uTime!.value = t;
      mat.uniforms.uSpeed!.value = (4.6 + (idx % 3) * 0.85) * speedMultiplier;
      const hop = curves[idx]!.hop;
      const stageMatch = activeStage === hop || activeStage === hop + 1 ? 1.0 : 0.0;
      mat.uniforms.uActiveBoost!.value = Math.max(surgeFactor, stageMatch * 0.7);
    });

    // Station 01 animations
    if (scannerRingOneRef.current && scannerRingTwoRef.current && !spatialStore.reducedMotion) {
      scannerRingOneRef.current.position.y = Math.sin(t * 2.4 * speedMultiplier) * 0.46;
      scannerRingTwoRef.current.position.y = -Math.sin(t * 2.4 * speedMultiplier) * 0.46;
    }
    if (tokenOrbitRef.current && !spatialStore.reducedMotion) {
      tokenOrbitRef.current.rotation.y = t * 0.85 * speedMultiplier;
    }

    // Station 02 HNSW graph rotation & Top-K sweep ring
    if (vectorSphereRef.current && !spatialStore.reducedMotion) {
      vectorSphereRef.current.rotation.y = t * 0.48 * speedMultiplier;
      vectorSphereRef.current.rotation.x = Math.sin(t * 0.6) * 0.2;
    }
    if (searchRingRef.current && !spatialStore.reducedMotion) {
      searchRingRef.current.rotation.z = -t * 1.65 * speedMultiplier;
      searchRingRef.current.rotation.x = 0.75 + Math.cos(t * 0.9) * 0.25;
    }

    // Station 03 ReAct Crystal Core & tool satellites
    if (agentCrystalRef.current && !spatialStore.reducedMotion) {
      agentCrystalRef.current.rotation.y = -t * 0.95 * speedMultiplier;
      agentCrystalRef.current.rotation.z = t * 0.45 * speedMultiplier;
      const targetS = 1 + surgeFactor * 0.16;
      agentCrystalRef.current.scale.setScalar(
        THREE.MathUtils.lerp(agentCrystalRef.current.scale.x, targetS, dt * 6)
      );
    }
    if (agentSatellitesRef.current && !spatialStore.reducedMotion) {
      agentSatellitesRef.current.rotation.y = t * 1.35 * speedMultiplier;
      agentSatellitesRef.current.rotation.x = Math.sin(t * 0.75) * 0.28;
    }

    // Station 04 FastAPI Monolith pulse
    if (monolithCoreRef.current) {
      const targetS = 1 + surgeFactor * 0.1;
      monolithCoreRef.current.scale.setScalar(
        THREE.MathUtils.lerp(monolithCoreRef.current.scale.x, targetS, dt * 6)
      );
    }
    if (outputPulseRingRef.current && !spatialStore.reducedMotion) {
      const ringLife = (t * (0.65 * speedMultiplier)) % 1;
      outputPulseRingRef.current.position.y = -0.58 + ringLife * 1.24;
      outputPulseRingRef.current.scale.setScalar(1 + ringLife * 0.28);
    }

    // 150 Tangentially Oriented Directional Photon Capsules
    if (packetsRef.current) {
      packetSeeds.forEach((seed, idx) => {
        const curveObj = curves[seed.curveIdx]!.curve;
        const u = spatialStore.reducedMotion
          ? seed.offset % 1
          : (seed.offset + t * seed.speed * speedMultiplier) % 1;
        const uNext = (u + 0.018) % 1;
        curveObj.getPointAt(u, tempPt);
        curveObj.getPointAt(uNext, tempNextPt);

        dummy.position.copy(tempPt);
        dummy.lookAt(tempNextPt);
        const taper = Math.sin(u * Math.PI);
        const base = seed.scaleBase * (1 + surgeFactor * 0.45) * (0.45 + taper * 0.7);
        dummy.scale.set(base * 0.7, base * 0.7, base * 2.2);
        dummy.updateMatrix();
        packetsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      packetsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const activeStage = spatialStore.activeRagStage;

  return (
    <group>
      {/* Coordinate Telemetry Grid Floor */}
      <mesh position={[0, -1.12, 0]} rotation={[-Math.PI / 2, 0, 0]} material={floorMaterial}>
        <planeGeometry args={[14.5, 7.6]} />
      </mesh>

      {/* 4 Obsidian & 24K Gold Architectural Plinths */}
      {STATION_X.map((sx, idx) => (
        <StationPlinth key={`plinth-${idx}`} x={sx} isFocused={activeStage === idx} />
      ))}

      {/* STATION 01 (-3.9): Document Ingestion & Dual Laser Chunker */}
      <group position={[STATION_X[0], 0.05, 0]}>
        {[-0.28, -0.06, 0.16, 0.38].map((yPos, idx) => (
          <mesh key={`slab-${idx}`} position={[0, yPos, 0]} castShadow>
            <boxGeometry args={[0.92, 0.07, 0.68]} />
            <meshPhysicalMaterial
              color={idx % 2 === 0 ? '#1C1A17' : '#FCFBF7'}
              metalness={idx % 2 === 0 ? 0.4 : 0.08}
              roughness={0.22}
              clearcoat={0.85}
            />
          </mesh>
        ))}
        <mesh ref={scannerRingOneRef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.66, 0.022, 12, 48]} />
          <meshStandardMaterial
            color="#FFE79E"
            emissive="#D4A23A"
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={scannerRingTwoRef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.74, 0.015, 12, 48]} />
          <meshBasicMaterial color="#E5BF60" transparent opacity={0.75} />
        </mesh>
        <group ref={tokenOrbitRef}>
          {[0, 1, 2, 3, 4, 5].map((ti) => {
            const ang = (ti / 6) * Math.PI * 2;
            return (
              <mesh
                key={`tok-${ti}`}
                position={[Math.cos(ang) * 0.66, Math.sin(ang * 2) * 0.25, Math.sin(ang) * 0.66]}
              >
                <boxGeometry args={[0.09, 0.09, 0.09]} />
                <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.4} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* STATION 02 (-1.3): 40-Node Geodesic HNSW Vector Graph */}
      <group position={[STATION_X[1], 0.08, 0]}>
        <group ref={vectorSphereRef}>
          <lineSegments geometry={synapticGeometry}>
            <lineBasicMaterial color="#A87A1D" transparent opacity={0.62} />
          </lineSegments>
          {vectorNodes.map(([x, y, z], idx) => (
            <mesh key={`hnsw-${idx}`} position={[x, y, z]}>
              <sphereGeometry args={[idx % 4 === 0 ? 0.072 : 0.048, 14, 14]} />
              {idx % 3 === 0 ? (
                <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.4} />
              ) : idx % 3 === 1 ? (
                <meshPhysicalMaterial color="#1C1A17" metalness={0.4} roughness={0.2} clearcoat={0.9} />
              ) : (
                <meshPhysicalMaterial color="#FCFBF7" roughness={0.16} clearcoat={1} />
              )}
            </mesh>
          ))}
        </group>
        <mesh ref={searchRingRef} rotation={[0.75, 0.3, 0]}>
          <torusGeometry args={[0.82, 0.02, 12, 64]} />
          <meshStandardMaterial
            color="#FFE79E"
            emissive="#D4A23A"
            emissiveIntensity={1.9}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* STATION 03 (+1.3): Crystal-Shielded ReAct Agent Reactor */}
      <group position={[STATION_X[2], 0.08, 0]}>
        <group ref={agentCrystalRef}>
          <mesh>
            <octahedronGeometry args={[0.34, 0]} />
            <meshStandardMaterial
              color="#FFE599"
              emissive="#C79738"
              emissiveIntensity={1.9}
              metalness={0.92}
              roughness={0.12}
              toneMapped={false}
            />
          </mesh>
          <mesh>
            <dodecahedronGeometry args={[0.52, 0]} />
            <MeshTransmissionMaterial
              backside
              samples={4}
              resolution={128}
              thickness={0.9}
              roughness={0.04}
              transmission={0.95}
              ior={1.5}
              color="#FFFDF8"
              attenuationColor="#E8C266"
              attenuationDistance={1.7}
            />
          </mesh>
          <mesh rotation={[0.55, 0.3, 0]}>
            <torusGeometry args={[0.68, 0.032, 16, 64]} />
            <meshPhysicalMaterial color="#1C1A17" metalness={0.5} roughness={0.2} clearcoat={1} />
          </mesh>
          <mesh rotation={[-0.6, 0.85, 0.3]}>
            <torusGeometry args={[0.78, 0.024, 16, 64]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.4} />
          </mesh>
        </group>

        <group ref={agentSatellitesRef}>
          {[0, 1, 2].map((si) => {
            const ang = (si / 3) * Math.PI * 2;
            return (
              <mesh key={`sat-${si}`} position={[Math.cos(ang) * 0.9, 0.08, Math.sin(ang) * 0.9]}>
                <octahedronGeometry args={[0.08, 0]} />
                <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.3} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* STATION 04 (+3.9): Obsidian & 24K Gold FastAPI Response Monolith */}
      <group position={[STATION_X[3], 0.05, 0]}>
        <group ref={monolithCoreRef}>
          <mesh castShadow>
            <boxGeometry args={[0.78, 1.18, 0.22]} />
            <meshPhysicalMaterial color="#1C1A17" metalness={0.45} roughness={0.22} clearcoat={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.12]}>
            <boxGeometry args={[0.66, 1.04, 0.03]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.16} envMapIntensity={2.3} />
          </mesh>
          <mesh position={[0, 0, 0.14]}>
            <planeGeometry args={[0.56, 0.92]} />
            <meshStandardMaterial color="#FCFBF7" roughness={0.35} />
          </mesh>
          {[0.24, 0.06, -0.12, -0.3].map((by, bi) => (
            <mesh key={`bar-${bi}`} position={[0, by, 0.148]}>
              <planeGeometry args={[0.42 - bi * 0.05, 0.055]} />
              <meshStandardMaterial
                color="#FFE599"
                emissive="#D49B27"
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
        <mesh ref={outputPulseRingRef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.56, 0.018, 12, 48]} />
          <meshStandardMaterial
            color="#FFE79E"
            emissive="#D4A23A"
            emissiveIntensity={1.9}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* 15 Braided Custom-Shader Fiber-Optic Conduits */}
      {tubeGeometries.map((geom, idx) => (
        <mesh key={`conduit-${idx}`} geometry={geom} material={conduitMaterials[idx]!} />
      ))}

      {/* 150 Tangentially Oriented Directional Photon Capsules */}
      <instancedMesh ref={packetsRef} args={[undefined, undefined, PACKET_COUNT]}>
        <octahedronGeometry args={[0.048, 0]} />
        <meshStandardMaterial
          color="#FFF2C2"
          emissive="#DF9F28"
          emissiveIntensity={2.35}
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
      { rootMargin: '150px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-[420px] w-full overflow-hidden rounded-3xl border border-[#C79738]/45 bg-[#FAF7F0] shadow-[0_28px_70px_-22px_hsl(38_30%_34%_/_0.2)] sm:h-[490px]"
    >
      <Canvas
        frameloop={isVisible ? 'always' : 'never'}
        dpr={[1, 1.5]}
        shadows
        camera={{ position: [0, 1.88, 8.2], fov: 38, near: 0.1, far: 40 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#FAF7F0']} />
        <fog attach="fog" args={['#FAF7F0', 12, 26]} />

        <ambientLight intensity={0.85} color="#FFFDF8" />
        <directionalLight position={[5, 8, 6]} intensity={1.9} color="#FFFDF7" castShadow />
        <directionalLight position={[-5, 2, 4]} intensity={0.95} color="#F2D078" />

        <Environment resolution={128}>
          <Lightformer form="rect" intensity={2.8} position={[0, 5, -2]} scale={[12, 4, 1]} color="#FFFDF8" />
          <Lightformer form="ring" intensity={2.2} position={[5, 3, 4]} scale={[4, 4, 1]} color="#F4D37B" />
          <Lightformer form="rect" intensity={1.5} position={[-5, 2, 3]} scale={[8, 3, 1]} color="#FFFFFF" />
        </Environment>

        <RagReactorMesh />
        <Sparkles count={36} scale={[10, 3, 3]} size={1.8} speed={0.25} opacity={0.48} color="#C79738" />
      </Canvas>
    </div>
  );
}
