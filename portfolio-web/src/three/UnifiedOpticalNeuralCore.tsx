import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { spatialStore } from '../lib/spatialStore';

const ORBITAL_ANGLES = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
const DEGREE_TICKS = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2);
const TOTAL_NEURAL_NODES = 144;
const SYNAPTIC_ANCHOR_COUNT = 48;
const QUERY_PHOTON_COUNT = 24;

const CLUSTER_CENTERS: [number, number, number][] = [
  [-1.08, 0.56, 0.35],
  [0.98, 0.62, -0.25],
  [0.05, -0.82, 0.55],
];

const HOLO_RING_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HOLO_RING_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(max(0.0, 1.0 - abs(dot(vNormal, viewDir))), 2.1);
    float sweep = 0.55 + 0.45 * sin(vUv.x * 38.0 - uTime * 3.0);
    vec3 gold = vec3(0.84, 0.64, 0.23);
    float alpha = (0.28 + fresnel * 0.68) * sweep * uOpacity;
    gl_FragColor = vec4(gold, alpha);
  }
`;

interface NodeFormations {
  heroPos: THREE.Vector3;
  lensPos: THREE.Vector3;
  latticePos: THREE.Vector3;
  clusterIdx: number;
  isAnchor: boolean;
  phase: number;
  size: number;
}

function buildFormations(): {
  nodes: NodeFormations[];
  edgePairs: [number, number][];
} {
  const nodes: NodeFormations[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < TOTAL_NEURAL_NODES; i += 1) {
    const clusterIdx = i % 3;
    const theta = i * goldenAngle;
    const yRatio = 1 - (i / (TOTAL_NEURAL_NODES - 1)) * 2;
    const rSphere = Math.sqrt(Math.max(0, 1 - yRatio * yRatio));

    // 1. Hero formation: nested orbital harmonic rings hugging the Crystal Sphere
    const ringTier = i % 3;
    const heroR = ringTier === 0 ? 1.78 : ringTier === 1 ? 2.22 : 2.68;
    const heroAngle = (i / TOTAL_NEURAL_NODES) * Math.PI * 6 + ringTier * 0.7;
    const heroTilt = ringTier === 0 ? 0.65 : ringTier === 1 ? -0.55 : 1.15;
    const hx = Math.cos(heroAngle) * heroR;
    const hyRaw = Math.sin(heroAngle) * heroR;
    const hzRaw = ((i % 7) - 3) * 0.04;
    const heroPos = new THREE.Vector3(
      hx,
      hyRaw * Math.cos(heroTilt) - hzRaw * Math.sin(heroTilt),
      hyRaw * Math.sin(heroTilt) + hzRaw * Math.cos(heroTilt)
    );

    // 2. Optical AI Lens formation (#about): arcing leftward filaments scanning the portrait deck
    const arcT = i / (TOTAL_NEURAL_NODES - 1);
    const arcAngle = (arcT - 0.5) * 1.45;
    const spreadRadius = 0.65 + (i % 5) * 0.22;
    const lx = -0.35 - arcT * 3.85 + Math.sin(i * 1.3) * 0.16;
    const ly = Math.sin(arcAngle) * spreadRadius * 1.15 + ((i % 9) - 4) * 0.09;
    const lz = -0.25 - arcT * 0.95 + Math.cos(i * 0.9) * 0.35;
    const lensPos = new THREE.Vector3(lx, ly, lz);

    // 3. Semantic Vector Constellation (#rag-engine): 3 semantic clusters inside a geodesic orb
    const center = CLUSTER_CENTERS[clusterIdx]!;
    const localR = 0.58 + (i % 4) * 0.13;
    const latticePos = new THREE.Vector3(
      center[0] + Math.cos(theta) * rSphere * localR,
      center[1] + yRatio * localR * 0.92,
      center[2] + Math.sin(theta) * rSphere * localR
    );

    nodes.push({
      heroPos,
      lensPos,
      latticePos,
      clusterIdx,
      isAnchor: i < SYNAPTIC_ANCHOR_COUNT,
      phase: (i * 0.6180339) % (Math.PI * 2),
      size: i % 5 === 0 ? 0.068 : i < SYNAPTIC_ANCHOR_COUNT ? 0.05 : 0.036,
    });
  }

  // Build crisp geodesic anchor edge index pairs for dynamic WebGL LineSegments
  const edgePairs: [number, number][] = [];
  for (let i = 0; i < SYNAPTIC_ANCHOR_COUNT; i += 1) {
    for (let j = i + 1; j < SYNAPTIC_ANCHOR_COUNT; j += 1) {
      const a = nodes[i]!;
      const b = nodes[j]!;
      if (a.clusterIdx === b.clusterIdx && a.latticePos.distanceTo(b.latticePos) < 1.18) {
        edgePairs.push([i, j]);
      } else if (a.clusterIdx !== b.clusterIdx && (i + j) % 19 === 0 && edgePairs.length < 96) {
        edgePairs.push([i, j]);
      }
    }
  }

  return { nodes, edgePairs };
}

export function UnifiedOpticalNeuralCore() {
  const { size } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const crystalShellGroupRef = useRef<THREE.Group>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const innerNucleusRef = useRef<THREE.Group>(null);
  const ringOneRef = useRef<THREE.Group>(null);
  const ringTwoRef = useRef<THREE.Group>(null);
  const ringThreeRef = useRef<THREE.Group>(null);
  const astrolabeFieldRef = useRef<THREE.Group>(null);
  const nodesInstancedRef = useRef<THREE.InstancedMesh>(null);
  const photonsInstancedRef = useRef<THREE.InstancedMesh>(null);

  const smoothWeights = useRef({ hero: 1, lens: 0, lattice: 0, projects: 0 });
  const explodeProgressRef = useRef(0);

  const { nodes, edgePairs } = useMemo(() => buildFormations(), []);
  const computedNodePositions = useMemo(
    () => Array.from({ length: TOTAL_NEURAL_NODES }, () => new THREE.Vector3()),
    []
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempBlend = useMemo(() => new THREE.Vector3(), []);

  const edgePositionsArray = useMemo(
    () => new Float32Array(edgePairs.length * 6),
    [edgePairs.length]
  );

  const synapticLineGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(edgePositionsArray, 3));
    return geom;
  }, [edgePositionsArray]);

  const shadowMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uOpacity: { value: 0.16 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float d = distance(vUv, vec2(0.5)) * 2.0;
            float alpha = pow(max(0.0, 1.0 - d), 2.3) * uOpacity;
            gl_FragColor = vec4(0.58, 0.45, 0.22, alpha);
          }
        `,
      }),
    []
  );

  const holoRingMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: HOLO_RING_VERT,
        fragmentShader: HOLO_RING_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0.6 },
        },
      }),
    []
  );

  useEffect(() => {
    return () => {
      synapticLineGeometry.dispose();
      shadowMaterial.dispose();
      holoRingMaterial.dispose();
    };
  }, [synapticLineGeometry, shadowMaterial, holoRingMaterial]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const isDesktop = size.width >= 1024;
    const damp = spatialStore.reducedMotion ? 1 : 1 - Math.exp(-dt * 5.2);

    // Smooth continuous transition between Hero Sphere, Optical AI Lens, and Vector Constellation
    const sw = smoothWeights.current;
    sw.hero = THREE.MathUtils.lerp(sw.hero, spatialStore.stageWeights.hero, damp);
    sw.lens = THREE.MathUtils.lerp(sw.lens, spatialStore.stageWeights.lens, damp);
    sw.lattice = THREE.MathUtils.lerp(sw.lattice, spatialStore.stageWeights.lattice, damp);
    sw.projects = THREE.MathUtils.lerp(sw.projects, spatialStore.stageWeights.projects, damp);

    const activeTotal = sw.hero + sw.lens + sw.lattice;
    const visWeight = Math.min(1, Math.max(0, activeTotal * (1 - sw.projects * 0.9)));

    const nowMs = performance.now();
    const scanAge = nowMs - spatialStore.photoSwitchTimestamp;
    const scanPulse =
      scanAge >= 0 && scanAge < 1200 ? Math.sin((scanAge / 1200) * Math.PI) : 0;

    const surgeAge = nowMs - spatialStore.ragSurgeTimestamp;
    const surgePulse =
      surgeAge >= 0 && surgeAge < 2200 ? Math.sin((surgeAge / 2200) * Math.PI) : 0;

    holoRingMaterial.uniforms.uTime!.value = t;
    holoRingMaterial.uniforms.uOpacity!.value =
      (0.55 + scanPulse * 0.35 + surgePulse * 0.35) * visWeight;

    if (!spatialStore.isDragging) {
      spatialStore.dragRotation.y += spatialStore.dragVelocity.y;
      spatialStore.dragRotation.x += spatialStore.dragVelocity.x;
      spatialStore.dragVelocity.x *= 0.92;
      spatialStore.dragVelocity.y *= 0.92;
    }

    // Blended world coordinates & scale across viewport scroll
    const normSum = Math.max(0.0001, sw.hero + sw.lens + sw.lattice);
    const hW = sw.hero / normSum;
    const lW = sw.lens / normSum;
    const vW = sw.lattice / normSum;

    const targetX = isDesktop ? hW * 2.35 + lW * 4.35 + vW * 2.65 : 0;
    const targetY = isDesktop ? hW * 0.08 + lW * 0.85 + vW * 0.05 : hW * 1.15 + lW * 1.5 + vW * 1.25;
    const targetScale =
      (isDesktop ? hW * 1.04 + lW * 0.68 + vW * 0.86 : 0.64) *
      (1 + scanPulse * 0.06 + surgePulse * 0.07) *
      Math.max(0.001, visWeight);

    if (rootRef.current) {
      rootRef.current.visible = visWeight > 0.02;
      rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, targetX, damp);
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetY + (spatialStore.reducedMotion ? 0 : Math.sin(t * 0.9) * 0.07),
        damp
      );
      rootRef.current.position.z = -sw.projects * 2.2;
      rootRef.current.scale.setScalar(targetScale);

      // Gentle drag & pointer response without snapping
      const baseYawOffset = lW * -0.35;
      const targetRotX = spatialStore.dragRotation.x + spatialStore.pointerNDC.y * -0.16;
      const targetRotY =
        baseYawOffset +
        spatialStore.dragRotation.y +
        spatialStore.pointerNDC.x * 0.25 +
        (spatialStore.reducedMotion ? 0 : t * (0.14 * hW + 0.08 * vW));
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, damp);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, damp);
    }

    if (shadowRef.current) {
      shadowRef.current.visible = visWeight > 0.08;
      shadowRef.current.position.set(targetX, -2.55, 0);
      shadowMaterial.uniforms.uOpacity!.value = 0.16 * visWeight;
    }

    // Crystal shell shrinks smoothly into central Vector Hub when transitioning from Hero to Vector Graph
    const crystalTargetScale = Math.max(0.45, hW * 1.0 + lW * 0.72 + vW * 0.46);
    if (crystalShellGroupRef.current) {
      crystalShellGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(crystalShellGroupRef.current.scale.x, crystalTargetScale, damp)
      );
    }

    if (crystalRef.current && !spatialStore.reducedMotion) {
      crystalRef.current.rotation.y = -t * 0.25;
      crystalRef.current.rotation.z = Math.sin(t * 0.4) * 0.14;
    }
    if (innerNucleusRef.current && !spatialStore.reducedMotion) {
      innerNucleusRef.current.rotation.y = t * (0.68 + scanPulse * 1.4 + surgePulse * 1.6);
      innerNucleusRef.current.rotation.x = t * 0.36;
    }

    // Rings morph from 3-axis gyroscope -> concentric Optical Aperture (lens) -> Equatorial Astrolabe (lattice)
    const expTarget = spatialStore.isDeconstructed ? 1 : lW * 0.28 + scanPulse * 0.35;
    explodeProgressRef.current = THREE.MathUtils.lerp(explodeProgressRef.current, expTarget, damp);
    const exp = explodeProgressRef.current;

    if (ringOneRef.current) {
      ringOneRef.current.scale.setScalar(1 + exp * 0.2 + lW * 0.08);
      ringOneRef.current.position.z = exp * 0.55;
      if (!spatialStore.reducedMotion) {
        ringOneRef.current.rotation.z = t * (0.34 + scanPulse * 1.2);
        ringOneRef.current.rotation.x = THREE.MathUtils.lerp(
          0.65 + Math.sin(t * 0.45) * 0.16,
          0.18,
          lW
        );
      }
    }

    if (ringTwoRef.current) {
      ringTwoRef.current.scale.setScalar(1 + exp * 0.3 + vW * 0.12);
      ringTwoRef.current.position.z = -exp * 0.14;
      if (!spatialStore.reducedMotion) {
        ringTwoRef.current.rotation.y = THREE.MathUtils.lerp(-t * 0.28, -0.35, lW);
        ringTwoRef.current.rotation.z = -0.55 + Math.cos(t * 0.38) * 0.16;
      }
    }

    if (ringThreeRef.current) {
      ringThreeRef.current.scale.setScalar(1 + exp * 0.42 + vW * 0.22);
      ringThreeRef.current.position.z = -exp * 0.65;
      if (!spatialStore.reducedMotion) {
        ringThreeRef.current.rotation.x = THREE.MathUtils.lerp(1.15 + Math.sin(t * 0.25) * 0.18, 1.38, vW);
        ringThreeRef.current.rotation.y = t * 0.2;
      }
    }

    // Update 144 Instanced Golden Neural Nodes & Synaptic Lines
    const showField = lW * 0.9 + vW * 1.0 + hW * 0.45;
    if (astrolabeFieldRef.current) {
      astrolabeFieldRef.current.visible = visWeight > 0.04;
    }

    if (nodesInstancedRef.current) {
      const activeCluster = spatialStore.activeVectorCluster;
      for (let i = 0; i < TOTAL_NEURAL_NODES; i += 1) {
        const node = nodes[i]!;
        tempBlend
          .copy(node.heroPos)
          .multiplyScalar(hW)
          .addScaledVector(node.lensPos, lW)
          .addScaledVector(node.latticePos, vW);

        if (!spatialStore.reducedMotion) {
          const drift = Math.sin(t * 1.15 + node.phase) * (0.04 + lW * 0.06 + vW * 0.05);
          tempBlend.y += drift;
          tempBlend.x += Math.cos(t * 0.85 + node.phase) * 0.03 * (lW + vW);
        }

        computedNodePositions[i]!.copy(tempBlend);

        // Cluster highlight when RAG query matches active cluster
        const isMatchedCluster = vW > 0.25 && node.clusterIdx === activeCluster;
        const clusterBoost = isMatchedCluster ? 1.42 + surgePulse * 0.75 : 1.0;

        // Traveling optical scan pulse sweeping across portrait particles
        const waveMatch =
          scanPulse > 0.01 && lW > 0.2
            ? Math.max(0, Math.sin((node.phase + t * 4.5) * 1.5)) * scanPulse * 0.9
            : 0;

        const nodeScale = node.size * showField * clusterBoost * (1 + waveMatch) * 19;
        dummy.position.copy(tempBlend);
        dummy.scale.setScalar(Math.max(0.001, nodeScale));
        dummy.rotation.set(t * 0.4 + node.phase, t * 0.6, 0);
        dummy.updateMatrix();
        nodesInstancedRef.current.setMatrixAt(i, dummy.matrix);
      }
      nodesInstancedRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update dynamic geodesic synaptic lines connecting anchor nodes
    const posAttr = synapticLineGeometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let e = 0; e < edgePairs.length; e += 1) {
      const pair = edgePairs[e]!;
      const pA = computedNodePositions[pair[0]]!;
      const pB = computedNodePositions[pair[1]]!;
      const base = e * 6;
      arr[base] = pA.x;
      arr[base + 1] = pA.y;
      arr[base + 2] = pA.z;
      arr[base + 3] = pB.x;
      arr[base + 4] = pB.y;
      arr[base + 5] = pB.z;
    }
    posAttr.needsUpdate = true;

    // 24 Streaming Query Photons from central crystal nucleus into active semantic cluster (or scanning lens)
    if (photonsInstancedRef.current) {
      const activeClusterPt = CLUSTER_CENTERS[spatialStore.activeVectorCluster]!;
      for (let p = 0; p < QUERY_PHOTON_COUNT; p += 1) {
        const speed = 0.45 + (p % 5) * 0.1 + surgePulse * 0.6 + scanPulse * 0.5;
        const u = spatialStore.reducedMotion ? (p / QUERY_PHOTON_COUNT) : ((t * speed + p / QUERY_PHOTON_COUNT) % 1);
        const targetNode = nodes[(p * 3 + spatialStore.activeVectorCluster) % TOTAL_NEURAL_NODES]!;

        const endX = lW * targetNode.lensPos.x + vW * activeClusterPt[0] + hW * Math.cos(u * Math.PI * 2) * 1.9;
        const endY = lW * targetNode.lensPos.y + vW * activeClusterPt[1] + hW * Math.sin(u * Math.PI * 2) * 1.9;
        const endZ = lW * targetNode.lensPos.z + vW * activeClusterPt[2];

        const curX = THREE.MathUtils.lerp(0, endX, u);
        const curY = THREE.MathUtils.lerp(0, endY, u) + Math.sin(u * Math.PI) * 0.28;
        const curZ = THREE.MathUtils.lerp(0, endZ, u);

        const fade = Math.sin(u * Math.PI);
        const s = (vW + lW * 0.85) * fade * (0.85 + surgePulse * 0.6 + scanPulse * 0.5);
        dummy.position.set(curX, curY, curZ);
        dummy.scale.setScalar(Math.max(0.001, s));
        dummy.rotation.set(t * 2 + p, t, 0);
        dummy.updateMatrix();
        photonsInstancedRef.current.setMatrixAt(p, dummy.matrix);
      }
      photonsInstancedRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <mesh ref={shadowRef} position={[2.35, -2.55, 0]} rotation={[-Math.PI / 2, 0, 0]} material={shadowMaterial}>
        <planeGeometry args={[5.4, 5.4]} />
      </mesh>

      <group ref={rootRef} position={[2.35, 0.08, 0]}>
        {/* Central Crystal Shell + 24K Gold Nucleus */}
        <group ref={crystalShellGroupRef}>
          <group ref={innerNucleusRef}>
            <mesh castShadow>
              <octahedronGeometry args={[0.62, 0]} />
              <meshPhysicalMaterial
                color="#D4A23A"
                emissive="#A67418"
                emissiveIntensity={0.46}
                metalness={1}
                roughness={0.14}
                clearcoat={1}
                envMapIntensity={2.4}
              />
            </mesh>
            <mesh>
              <icosahedronGeometry args={[0.88, 1]} />
              <meshStandardMaterial color="#C79738" metalness={0.95} roughness={0.22} wireframe />
            </mesh>
          </group>

          <mesh ref={crystalRef}>
            <icosahedronGeometry args={[1.24, 0]} />
            <MeshTransmissionMaterial
              backside
              samples={6}
              resolution={256}
              thickness={1.15}
              roughness={0.05}
              transmission={0.96}
              ior={1.5}
              chromaticAberration={0.03}
              anisotropy={0.2}
              distortion={0.07}
              color="#FFFDF8"
              attenuationColor="#F3D98B"
              attenuationDistance={2.8}
            />
          </mesh>
        </group>

        {/* Gimbal Ring 1 — Brushed 24K Gold */}
        <group ref={ringOneRef} rotation={[0.65, 0.2, 0]}>
          <mesh castShadow>
            <torusGeometry args={[1.74, 0.045, 24, 96]} />
            <meshPhysicalMaterial
              color="#D8AB48"
              metalness={0.96}
              roughness={0.16}
              clearcoat={0.9}
              envMapIntensity={2.2}
            />
          </mesh>
          {ORBITAL_ANGLES.map((ang) => (
            <mesh key={`r1-${ang}`} position={[Math.cos(ang) * 1.74, Math.sin(ang) * 1.74, 0]}>
              <sphereGeometry args={[0.09, 24, 24]} />
              <meshPhysicalMaterial color="#FFFDF7" metalness={0.1} roughness={0.12} clearcoat={1} />
            </mesh>
          ))}
        </group>

        {/* Gimbal Ring 2 — Satin Porcelain & Gold Diamonds */}
        <group ref={ringTwoRef} rotation={[-0.55, 0.7, 0]}>
          <mesh castShadow>
            <torusGeometry args={[2.14, 0.04, 24, 96]} />
            <meshPhysicalMaterial
              color="#F4EFE4"
              metalness={0.15}
              roughness={0.2}
              clearcoat={1}
              envMapIntensity={1.6}
            />
          </mesh>
          {[0, Math.PI].map((ang) => (
            <mesh key={`r2-${ang}`} position={[Math.cos(ang) * 2.14, Math.sin(ang) * 2.14, 0]}>
              <octahedronGeometry args={[0.135, 0]} />
              <meshPhysicalMaterial
                color="#C79738"
                metalness={1}
                roughness={0.12}
                clearcoat={1}
                envMapIntensity={2.4}
              />
            </mesh>
          ))}
        </group>

        {/* Gimbal Ring 3 — Degree Astrolabe + GLSL Fresnel Halo */}
        <group ref={ringThreeRef} rotation={[1.15, -0.35, 0]}>
          <mesh>
            <torusGeometry args={[2.56, 0.03, 20, 112]} />
            <meshPhysicalMaterial
              color="#C79738"
              metalness={0.94}
              roughness={0.2}
              clearcoat={0.7}
              envMapIntensity={2.1}
            />
          </mesh>
          <mesh material={holoRingMaterial}>
            <torusGeometry args={[2.74, 0.013, 16, 128]} />
          </mesh>
          {DEGREE_TICKS.map((ang, idx) => (
            <mesh
              key={`tick-${idx}`}
              position={[Math.cos(ang) * 2.56, Math.sin(ang) * 2.56, 0]}
              rotation={[0, 0, ang]}
            >
              <boxGeometry args={[0.14, 0.022, 0.04]} />
              <meshPhysicalMaterial color="#E7C66E" metalness={1} roughness={0.14} envMapIntensity={2.3} />
            </mesh>
          ))}
        </group>

        {/* Unified 144 Neural Nodes, Synaptic Filaments & 24 Streaming Photons */}
        <group ref={astrolabeFieldRef}>
          <lineSegments geometry={synapticLineGeometry}>
            <lineBasicMaterial color="#C79738" transparent opacity={0.34} />
          </lineSegments>

          <instancedMesh ref={nodesInstancedRef} args={[undefined, undefined, TOTAL_NEURAL_NODES]}>
            <octahedronGeometry args={[0.042, 0]} />
            <meshPhysicalMaterial
              color="#E7C66E"
              metalness={0.92}
              roughness={0.14}
              clearcoat={1}
              envMapIntensity={2.2}
            />
          </instancedMesh>

          <instancedMesh ref={photonsInstancedRef} args={[undefined, undefined, QUERY_PHOTON_COUNT]}>
            <sphereGeometry args={[0.068, 12, 12]} />
            <meshStandardMaterial
              color="#FFF2C2"
              emissive="#DF9F28"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </instancedMesh>
        </group>
      </group>
    </group>
  );
}
