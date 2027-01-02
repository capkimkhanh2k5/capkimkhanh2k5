import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { spatialStore } from '../lib/spatialStore';

const CROWN_NODES = [0, 1, 2, 3, 4, 5].map((i) => (i / 6) * Math.PI * 2);

const SCAN_RING_VERT = /* glsl */ `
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

const SCAN_RING_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(max(0.0, 1.0 - abs(dot(vNormal, viewDir))), 2.0);
    float pulse = 0.5 + 0.5 * sin(vUv.x * 46.0 - uTime * 4.5);
    vec3 gold = vec3(0.92, 0.72, 0.28);
    float alpha = (0.32 + fresnel * 0.65) * pulse * uIntensity;
    gl_FragColor = vec4(gold, alpha);
  }
`;

export function AiCompanionRobot() {
  const { size } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const crownRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftIrisRef = useRef<THREE.Group>(null);
  const rightIrisRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const crystalCoreRef = useRef<THREE.Group>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const leftShoulderRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const scanWaveOneRef = useRef<THREE.Mesh>(null);
  const scanWaveTwoRef = useRef<THREE.Mesh>(null);
  const stabilizerRingRef = useRef<THREE.Mesh>(null);

  const explodeRef = useRef(0);
  const blinkTimerRef = useRef(0);
  const visibilityWeightRef = useRef(0);

  const shadowMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uOpacity: { value: 0 },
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
            gl_FragColor = vec4(0.55, 0.44, 0.24, alpha);
          }
        `,
      }),
    []
  );

  const holoMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SCAN_RING_VERT,
        fragmentShader: SCAN_RING_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: 0.7 },
        },
      }),
    []
  );

  useEffect(() => {
    return () => {
      shadowMaterial.dispose();
      holoMaterial.dispose();
    };
  }, [shadowMaterial, holoMaterial]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const isMobile = size.width < 768;

    // 1. Driven strictly by #ai-sentinel section visibility ratio (0 on Hero, 1 on AI Sentinel stage, 0 below)
    const targetWeight = spatialStore.stageWeights.sentinel;
    visibilityWeightRef.current = THREE.MathUtils.lerp(
      visibilityWeightRef.current,
      targetWeight,
      dt * 6.0
    );
    const w = visibilityWeightRef.current;

    const now = performance.now();
    const waveAge = now - spatialStore.robotWaveTimestamp;
    const isScanning =
      spatialStore.aiMode === 'scan' || (waveAge >= 0 && waveAge < 2400);
    const scanStrength = isScanning ? 1.0 : 0.0;

    holoMaterial.uniforms.uTime!.value = t;
    holoMaterial.uniforms.uIntensity!.value = (0.58 + scanStrength * 0.4) * w;

    const baseX = isMobile ? 0 : 2.3;
    const baseY = isMobile ? 1.1 : -0.05;
    const hoverBob = spatialStore.reducedMotion ? 0 : Math.sin(t * 1.45) * 0.09;

    if (rootRef.current) {
      rootRef.current.visible = w > 0.02;
      rootRef.current.position.x = baseX;
      rootRef.current.position.y = baseY + hoverBob - (1 - w) * 0.85;
      rootRef.current.position.z = (1 - w) * -1.8;
      rootRef.current.scale.setScalar((isMobile ? 0.72 : 1.06) * Math.max(0.001, w));

      const bodyRotY = spatialStore.dragRotation.y * 0.65 + spatialStore.pointerNDC.x * 0.2;
      const bodyRotX = spatialStore.dragRotation.x * 0.35;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, bodyRotY, dt * 5);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, bodyRotX, dt * 5);
    }

    if (shadowRef.current) {
      shadowRef.current.visible = w > 0.05;
      shadowRef.current.position.set(baseX, baseY - 2.15, 0);
      shadowMaterial.uniforms.uOpacity!.value = 0.22 * w;
    }

    // 2. Architectural Explode Mode
    const isExplode = spatialStore.aiMode === 'explode';
    explodeRef.current = THREE.MathUtils.lerp(explodeRef.current, isExplode ? 1 : 0, dt * 4.8);
    const exp = explodeRef.current;

    // 3. Cursor-Tracking Head + Horological Dual Iris Optics + Mechanical Shutter Blink
    if (headRef.current) {
      const lookYaw = spatialStore.pointerNDC.x * 0.48;
      const lookPitch = spatialStore.pointerNDC.y * -0.28;
      const nodTilt = isScanning ? Math.sin(t * 3.0) * 0.08 : 0;

      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, lookYaw, dt * 7);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, lookPitch, dt * 7);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, nodTilt, dt * 6);
      headRef.current.position.y = 0.84 + exp * 0.44;
    }

    blinkTimerRef.current += dt;
    const blinkCycle = blinkTimerRef.current % 3.5;
    const isBlinking = !spatialStore.reducedMotion && blinkCycle > 3.35;
    const targetIrisScaleY = isBlinking ? 0.08 : 1.0;

    if (leftIrisRef.current && rightIrisRef.current) {
      leftIrisRef.current.scale.y = THREE.MathUtils.lerp(leftIrisRef.current.scale.y, targetIrisScaleY, dt * 26);
      rightIrisRef.current.scale.y = THREE.MathUtils.lerp(rightIrisRef.current.scale.y, targetIrisScaleY, dt * 26);
      const shiftX = spatialStore.pointerNDC.x * 0.04;
      const shiftY = spatialStore.pointerNDC.y * 0.025;
      leftIrisRef.current.position.x = -0.21 + shiftX;
      rightIrisRef.current.position.x = 0.21 + shiftX;
      leftIrisRef.current.position.y = 0.02 + shiftY;
      rightIrisRef.current.position.y = 0.02 + shiftY;
      if (!spatialStore.reducedMotion) {
        leftIrisRef.current.rotation.z = t * (isScanning ? 2.6 : 0.7);
        rightIrisRef.current.rotation.z = -t * (isScanning ? 2.6 : 0.7);
      }
    }

    // 4. Holographic Dual Neural Crown Rings
    if (crownRef.current) {
      crownRef.current.position.y = 1.56 + exp * 0.65;
      crownRef.current.scale.setScalar(1 + exp * 0.28 + scanStrength * 0.12);
      if (!spatialStore.reducedMotion) {
        crownRef.current.rotation.y = t * (isScanning ? 2.2 : 0.72);
        crownRef.current.rotation.x = 0.22 + Math.sin(t * 0.85) * 0.1;
      }
    }

    // 5. Diamond Tensor Chest Heart
    if (crystalCoreRef.current) {
      crystalCoreRef.current.position.z = 0.34 + exp * 0.56;
    }
    if (innerCoreRef.current && !spatialStore.reducedMotion) {
      innerCoreRef.current.rotation.y = t * (isScanning ? 3.2 : 1.15);
      innerCoreRef.current.rotation.x = t * 0.65;
    }

    if (stabilizerRingRef.current) {
      stabilizerRingRef.current.position.y = -1.04 - exp * 0.38;
      if (!spatialStore.reducedMotion) {
        stabilizerRingRef.current.rotation.z = -t * 1.1;
      }
    }

    // 6. Multi-Segment Cybernetic Arms
    if (leftShoulderRef.current && rightShoulderRef.current) {
      leftShoulderRef.current.position.x = -0.82 - exp * 0.48;
      leftShoulderRef.current.position.y = -0.02 + (spatialStore.reducedMotion ? 0 : Math.sin(t * 1.6) * 0.04);
      leftShoulderRef.current.rotation.z = THREE.MathUtils.lerp(
        leftShoulderRef.current.rotation.z,
        0.16 + exp * 0.26,
        dt * 6
      );

      rightShoulderRef.current.position.x = 0.82 + exp * 0.48;
      if (isScanning && !spatialStore.reducedMotion) {
        rightShoulderRef.current.position.y = THREE.MathUtils.lerp(
          rightShoulderRef.current.position.y,
          0.32,
          dt * 7
        );
        rightShoulderRef.current.rotation.z = THREE.MathUtils.lerp(
          rightShoulderRef.current.rotation.z,
          2.15 + Math.sin(t * 10) * 0.28,
          dt * 9
        );
      } else {
        rightShoulderRef.current.position.y = THREE.MathUtils.lerp(
          rightShoulderRef.current.position.y,
          -0.02 + (spatialStore.reducedMotion ? 0 : Math.cos(t * 1.6) * 0.04),
          dt * 6
        );
        rightShoulderRef.current.rotation.z = THREE.MathUtils.lerp(
          rightShoulderRef.current.rotation.z,
          -0.16 - exp * 0.26,
          dt * 6
        );
      }
    }

    // 7. Dual Expanding Fresnel Neural Scan Waves
    const animateWave = (mesh: THREE.Mesh | null, offset: number) => {
      if (!mesh) return;
      if (isScanning && w > 0.2 && !spatialStore.reducedMotion) {
        const p = (t * 0.85 + offset) % 1;
        mesh.scale.setScalar(0.85 + p * 2.5);
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(p * Math.PI) * 0.55 * w;
      } else {
        mesh.scale.setScalar(0.01);
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = 0;
      }
    };
    animateWave(scanWaveOneRef.current, 0);
    animateWave(scanWaveTwoRef.current, 0.5);
  });

  return (
    <group>
      <mesh ref={shadowRef} position={[2.3, -2.2, 0]} rotation={[-Math.PI / 2, 0, 0]} material={shadowMaterial}>
        <planeGeometry args={[4.8, 4.8]} />
      </mesh>

      <group ref={rootRef} position={[2.3, -0.05, 0]} scale={0.001}>
        {/* Dual Holographic Neural Crown Rings */}
        <group ref={crownRef} position={[0, 1.56, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.74, 0.024, 16, 80]} />
            <meshPhysicalMaterial
              color="#D4A23A"
              metalness={0.96}
              roughness={0.12}
              clearcoat={1}
              envMapIntensity={2.4}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={holoMaterial}>
            <torusGeometry args={[0.92, 0.012, 16, 96]} />
          </mesh>
          {CROWN_NODES.map((ang) => (
            <mesh key={ang} position={[Math.cos(ang) * 0.74, 0, Math.sin(ang) * 0.74]}>
              <octahedronGeometry args={[0.055, 0]} />
              <meshStandardMaterial
                color="#FFE599"
                emissive="#D4A23A"
                emissiveIntensity={1.2}
                metalness={0.9}
                roughness={0.12}
              />
            </mesh>
          ))}
        </group>

        {/* Precision Porcelain Cranium + Horological Gold Gyro-Ears + Iris Optics */}
        <group ref={headRef} position={[0, 0.84, 0]}>
          <mesh scale={[1.08, 0.9, 0.98]} castShadow>
            <sphereGeometry args={[0.68, 42, 42]} />
            <meshPhysicalMaterial
              color="#FCFBF7"
              metalness={0.06}
              roughness={0.12}
              clearcoat={1}
              clearcoatRoughness={0.08}
              envMapIntensity={1.5}
            />
          </mesh>

          {/* 24K Gold Cranial Crest Seam */}
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.625, 0.022, 14, 64, Math.PI]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.98} roughness={0.14} envMapIntensity={2.4} />
          </mesh>

          {/* Concentric Dual-Ring Gyro Ear Pods */}
          {[-0.75, 0.75].map((ex, idx) => (
            <group key={`ear-${idx}`} position={[ex, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <mesh>
                <cylinderGeometry args={[0.19, 0.19, 0.08, 28]} />
                <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.3} />
              </mesh>
              <mesh position={[0, idx === 0 ? 0.06 : -0.06, 0]}>
                <cylinderGeometry args={[0.11, 0.11, 0.05, 24]} />
                <meshPhysicalMaterial color="#181512" roughness={0.15} metalness={0.4} clearcoat={1} />
              </mesh>
              <mesh position={[0, idx === 0 ? 0.09 : -0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.075, 0.012, 12, 32]} />
                <meshStandardMaterial color="#FFE599" emissive="#E5A93B" emissiveIntensity={1.4} />
              </mesh>
            </group>
          ))}

          {/* Obsidian Optical Visor + Double Gold Bezel */}
          <mesh position={[0, 0.01, 0.46]} scale={[1.08, 0.58, 0.44]}>
            <sphereGeometry args={[0.47, 36, 36]} />
            <meshPhysicalMaterial color="#151311" metalness={0.25} roughness={0.05} clearcoat={1} />
          </mesh>
          <mesh position={[0, 0.01, 0.51]} scale={[1.13, 0.62, 0.5]}>
            <torusGeometry args={[0.42, 0.02, 16, 72]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.98} roughness={0.14} envMapIntensity={2.4} />
          </mesh>
          <mesh position={[0, 0.01, 0.49]} scale={[1.18, 0.66, 0.48]} material={holoMaterial}>
            <torusGeometry args={[0.43, 0.01, 14, 72]} />
          </mesh>

          {/* Horological Golden Iris Rings & Luminous Pupils */}
          <group ref={leftIrisRef} position={[-0.21, 0.02, 0.68]}>
            <mesh>
              <torusGeometry args={[0.088, 0.014, 14, 32]} />
              <meshStandardMaterial color="#FFE599" emissive="#E5A93B" emissiveIntensity={2.0} toneMapped={false} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.044, 18, 18]} />
              <meshStandardMaterial color="#FFF6D6" emissive="#F0B843" emissiveIntensity={2.4} toneMapped={false} />
            </mesh>
          </group>

          <group ref={rightIrisRef} position={[0.21, 0.02, 0.68]}>
            <mesh>
              <torusGeometry args={[0.088, 0.014, 14, 32]} />
              <meshStandardMaterial color="#FFE599" emissive="#E5A93B" emissiveIntensity={2.0} toneMapped={false} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.044, 18, 18]} />
              <meshStandardMaterial color="#FFF6D6" emissive="#F0B843" emissiveIntensity={2.4} toneMapped={false} />
            </mesh>
          </group>
        </group>

        {/* Sculpted Porcelain Armor Torso + Open Sternum Diamond Tensor Reactor */}
        <group ref={torsoRef} position={[0, -0.28, 0]}>
          {/* Multi-layered Neck Gimbal Collar */}
          <mesh position={[0, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.38, 0.048, 20, 56]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.3} />
          </mesh>
          <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.45, 0.024, 16, 56]} />
            <meshPhysicalMaterial color="#FAF7F0" roughness={0.18} clearcoat={1} />
          </mesh>

          {/* Tapered Ceramic Armor Chest */}
          <mesh castShadow>
            <cylinderGeometry args={[0.56, 0.28, 0.94, 42]} />
            <meshPhysicalMaterial
              color="#FAF7F0"
              metalness={0.05}
              roughness={0.14}
              clearcoat={1}
              envMapIntensity={1.4}
            />
          </mesh>

          {/* Gold Rib Accents framing the torso */}
          {[-0.36, 0.36].map((rx) => (
            <mesh key={`rib-${rx}`} position={[rx, 0.06, 0.32]} rotation={[0.18, 0, rx > 0 ? -0.26 : 0.26]}>
              <boxGeometry args={[0.045, 0.56, 0.14]} />
              <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.16} envMapIntensity={2.2} />
            </mesh>
          ))}

          {/* Refractive Diamond Tensor Heart */}
          <group ref={crystalCoreRef} position={[0, 0.06, 0.34]}>
            <mesh rotation={[0, 0, 0]}>
              <torusGeometry args={[0.28, 0.026, 16, 48]} />
              <meshPhysicalMaterial color="#D4A23A" metalness={0.97} roughness={0.12} envMapIntensity={2.4} />
            </mesh>
            <mesh ref={innerCoreRef}>
              <octahedronGeometry args={[0.15, 0]} />
              <meshStandardMaterial
                color="#FFE599"
                emissive="#D49B27"
                emissiveIntensity={1.9}
                metalness={0.9}
                roughness={0.12}
                toneMapped={false}
              />
            </mesh>
            <mesh>
              <icosahedronGeometry args={[0.25, 0]} />
              <MeshTransmissionMaterial
                backside
                samples={4}
                resolution={128}
                thickness={0.8}
                roughness={0.04}
                transmission={0.95}
                ior={1.5}
                color="#FFFDF8"
                attenuationColor="#F3D98B"
                attenuationDistance={1.6}
              />
            </mesh>
          </group>

          {/* Lower Pelvic Tip & Stabilizer Ring */}
          <mesh position={[0, -0.47, 0]}>
            <sphereGeometry args={[0.28, 32, 32]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.15} envMapIntensity={2.2} />
          </mesh>
          <mesh ref={stabilizerRingRef} position={[0, -0.76, 0]} rotation={[Math.PI / 2, 0, 0]} material={holoMaterial}>
            <torusGeometry args={[0.42, 0.018, 16, 64]} />
          </mesh>
        </group>

        {/* Left & Right Multi-Segment Cybernetic Arms */}
        <group ref={leftShoulderRef} position={[-0.82, -0.02, 0.04]} rotation={[0, 0, 0.16]}>
          <mesh>
            <sphereGeometry args={[0.145, 24, 24]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.3} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <capsuleGeometry args={[0.11, 0.36, 14, 24]} />
            <meshPhysicalMaterial color="#FCFBF7" metalness={0.05} roughness={0.14} clearcoat={1} />
          </mesh>
          <mesh position={[0, -0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.115, 0.02, 14, 32]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.2} />
          </mesh>
          <mesh position={[-0.04, -0.68, 0]}>
            <capsuleGeometry args={[0.022, 0.12, 8, 12]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} />
          </mesh>
          <mesh position={[0.04, -0.68, 0]}>
            <capsuleGeometry args={[0.022, 0.12, 8, 12]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} />
          </mesh>
        </group>

        <group ref={rightShoulderRef} position={[0.82, -0.02, 0.04]} rotation={[0, 0, -0.16]}>
          <mesh>
            <sphereGeometry args={[0.145, 24, 24]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.3} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <capsuleGeometry args={[0.11, 0.36, 14, 24]} />
            <meshPhysicalMaterial color="#FCFBF7" metalness={0.05} roughness={0.14} clearcoat={1} />
          </mesh>
          <mesh position={[0, -0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.115, 0.02, 14, 32]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.2} />
          </mesh>
          <mesh position={[-0.04, -0.68, 0]}>
            <capsuleGeometry args={[0.022, 0.12, 8, 12]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} />
          </mesh>
          <mesh position={[0.04, -0.68, 0]}>
            <capsuleGeometry args={[0.022, 0.12, 8, 12]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} />
          </mesh>
        </group>

        {/* Dual Expanding Golden Neural Scan Waves */}
        <mesh ref={scanWaveOneRef} position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} scale={0.01}>
          <torusGeometry args={[1.02, 0.018, 12, 72]} />
          <meshBasicMaterial color="#C79738" transparent opacity={0} />
        </mesh>
        <mesh ref={scanWaveTwoRef} position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} scale={0.01}>
          <torusGeometry args={[1.02, 0.014, 12, 72]} />
          <meshBasicMaterial color="#E5BF60" transparent opacity={0} />
        </mesh>
      </group>
    </group>
  );
}
