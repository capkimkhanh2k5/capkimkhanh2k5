import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { spatialStore } from '../lib/spatialStore';

const HALO_NODE_ANGLES = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];

export function AiCompanionRobot() {
  const { size } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const crystalCoreRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);

  const explodeRef = useRef(0);
  const blinkTimerRef = useRef(0);

  const shadowMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uOpacity: { value: 0.2 },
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
            float alpha = pow(max(0.0, 1.0 - d), 2.2) * uOpacity;
            gl_FragColor = vec4(0.55, 0.44, 0.24, alpha);
          }
        `,
      }),
    []
  );

  useEffect(() => {
    return () => {
      shadowMaterial.dispose();
    };
  }, [shadowMaterial]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const scroll = spatialStore.scrollProgress;
    const isMobile = size.width < 768;

    // 1. Scroll-aware positioning: prominent on Hero right, smoothly parks offstage below Hero
    let targetX = isMobile ? 0 : 2.35;
    let targetY = isMobile ? 1.15 : 0.05;
    let targetZ = 0;
    let targetScale = isMobile ? 0.7 : 1.08;

    if (scroll >= 0.04) {
      const k = Math.min(1, (scroll - 0.04) / 0.14);
      targetX = THREE.MathUtils.lerp(isMobile ? 0 : 2.35, isMobile ? 0 : 3.2, k);
      targetY = THREE.MathUtils.lerp(isMobile ? 1.15 : 0.05, isMobile ? 4.8 : 5.4, k);
      targetZ = THREE.MathUtils.lerp(0, -3.5, k);
      targetScale = THREE.MathUtils.lerp(isMobile ? 0.7 : 1.08, 0.001, k);
    }

    // 2. Smooth 360-degree user pointer drag momentum
    if (!spatialStore.isDragging) {
      spatialStore.dragRotation.y += spatialStore.dragVelocity.y;
      spatialStore.dragRotation.x += spatialStore.dragVelocity.x;
      spatialStore.dragVelocity.x *= 0.92;
      spatialStore.dragVelocity.y *= 0.92;
    }

    const now = performance.now();
    const waveAge = now - spatialStore.robotWaveTimestamp;
    const isWaving = waveAge >= 0 && waveAge < 2200;
    const waveStrength = isWaving ? Math.sin((waveAge / 2200) * Math.PI) : 0;

    if (rootRef.current) {
      const hoverBob = spatialStore.reducedMotion ? 0 : Math.sin(t * 1.4) * 0.1;
      rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, targetX, dt * 4.5);
      rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetY + hoverBob, dt * 4.5);
      rootRef.current.position.z = THREE.MathUtils.lerp(rootRef.current.position.z, targetZ, dt * 4.5);
      rootRef.current.scale.setScalar(THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, dt * 5));

      const bodyRotY = spatialStore.dragRotation.y + spatialStore.pointerNDC.x * 0.18;
      const bodyRotX = spatialStore.dragRotation.x * 0.55;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, bodyRotY, dt * 5);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, bodyRotX, dt * 5);
    }

    if (shadowRef.current) {
      shadowRef.current.position.x = rootRef.current ? rootRef.current.position.x : targetX;
      shadowRef.current.position.y = (rootRef.current ? rootRef.current.position.y : targetY) - 2.15;
      shadowRef.current.position.z = rootRef.current ? rootRef.current.position.z : targetZ;
      shadowMaterial.uniforms.uOpacity!.value = scroll < 0.18 ? 0.2 * (1 - scroll / 0.18) : 0;
    }

    // 3. Deconstruct / Explode state
    explodeRef.current = THREE.MathUtils.lerp(
      explodeRef.current,
      spatialStore.isDeconstructed ? 1 : 0,
      dt * 4.8
    );
    const exp = explodeRef.current;

    // 4. Cursor-tracking Head LookAt + Blinking Golden Eyes
    if (headRef.current) {
      const lookYaw = spatialStore.pointerNDC.x * 0.45;
      const lookPitch = spatialStore.pointerNDC.y * -0.28;
      const tiltWave = isWaving ? waveStrength * 0.14 : 0;

      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, lookYaw, dt * 7);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, lookPitch, dt * 7);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, tiltWave, dt * 6);
      headRef.current.position.y = 0.78 + exp * 0.42;
    }

    blinkTimerRef.current += dt;
    const blinkCycle = blinkTimerRef.current % 3.6;
    const isBlinking = !spatialStore.reducedMotion && blinkCycle > 3.44;
    const targetEyeScaleY = isBlinking ? 0.1 : 1.0;

    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, targetEyeScaleY, dt * 24);
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, targetEyeScaleY, dt * 24);
      const eyeShiftX = spatialStore.pointerNDC.x * 0.045;
      const eyeShiftY = spatialStore.pointerNDC.y * 0.025;
      leftEyeRef.current.position.x = -0.19 + eyeShiftX;
      rightEyeRef.current.position.x = 0.19 + eyeShiftX;
      leftEyeRef.current.position.y = 0.03 + eyeShiftY;
      rightEyeRef.current.position.y = 0.03 + eyeShiftY;
    }

    // 5. Spinning Neural Halo & Chest Reactor Core
    if (haloRef.current) {
      haloRef.current.position.y = 1.46 + exp * 0.65;
      haloRef.current.scale.setScalar(1 + exp * 0.28 + waveStrength * 0.14);
      if (!spatialStore.reducedMotion) {
        haloRef.current.rotation.y = t * (isWaving ? 2.4 : 0.75);
        haloRef.current.rotation.x = 0.24 + Math.sin(t * 0.9) * 0.1;
      }
    }

    if (crystalCoreRef.current) {
      crystalCoreRef.current.position.z = 0.36 + exp * 0.48;
      if (!spatialStore.reducedMotion) {
        crystalCoreRef.current.rotation.y = t * 1.1;
        crystalCoreRef.current.rotation.x = t * 0.5;
      }
    }

    // 6. Floating Articulated Arms (Friendly Wave on AI Action)
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.position.x = -0.86 - exp * 0.46;
      leftArmRef.current.position.y = -0.32 + (spatialStore.reducedMotion ? 0 : Math.sin(t * 1.8) * 0.05);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, 0.12 + exp * 0.25, dt * 6);

      rightArmRef.current.position.x = 0.86 + exp * 0.46;
      if (isWaving && !spatialStore.reducedMotion) {
        const waveOsc = Math.sin(t * 12) * 0.38;
        rightArmRef.current.position.y = THREE.MathUtils.lerp(rightArmRef.current.position.y, 0.22, dt * 8);
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          2.35 + waveOsc,
          dt * 10
        );
      } else {
        rightArmRef.current.position.y = THREE.MathUtils.lerp(
          rightArmRef.current.position.y,
          -0.32 + (spatialStore.reducedMotion ? 0 : Math.cos(t * 1.8) * 0.05),
          dt * 6
        );
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          -0.12 - exp * 0.25,
          dt * 6
        );
      }
    }

    // 7. Golden AI Neural Scan Pulse Ring
    if (scanRingRef.current) {
      if (isWaving && !spatialStore.reducedMotion) {
        const progress = waveAge / 2200;
        scanRingRef.current.scale.setScalar(0.8 + progress * 2.8);
        const mat = scanRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, (1 - progress) * 0.8);
      } else {
        scanRingRef.current.scale.setScalar(0.01);
        const mat = scanRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = 0;
      }
    }
  });

  return (
    <group>
      <mesh ref={shadowRef} position={[2.35, -2.1, 0]} rotation={[-Math.PI / 2, 0, 0]} material={shadowMaterial}>
        <planeGeometry args={[4.6, 4.6]} />
      </mesh>

      <group ref={rootRef} position={[2.35, 0.05, 0]}>
        {/* Neural Halo Ring above Head */}
        <group ref={haloRef} position={[0, 1.46, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.72, 0.028, 16, 72]} />
            <meshPhysicalMaterial
              color="#D4A23A"
              metalness={0.96}
              roughness={0.14}
              clearcoat={1}
              envMapIntensity={2.3}
            />
          </mesh>
          {HALO_NODE_ANGLES.map((ang) => (
            <mesh key={ang} position={[Math.cos(ang) * 0.72, 0, Math.sin(ang) * 0.72]}>
              <sphereGeometry args={[0.06, 16, 16]} />
              <meshStandardMaterial
                color="#ECCB69"
                emissive="#D4A23A"
                emissiveIntensity={0.9}
                metalness={0.85}
                roughness={0.15}
              />
            </mesh>
          ))}
        </group>

        {/* Cursor-Tracking Porcelain Head */}
        <group ref={headRef} position={[0, 0.78, 0]}>
          <mesh scale={[1.08, 0.92, 0.98]} castShadow>
            <sphereGeometry args={[0.68, 36, 36]} />
            <meshPhysicalMaterial
              color="#FCFBF7"
              metalness={0.05}
              roughness={0.14}
              clearcoat={1}
              clearcoatRoughness={0.1}
              envMapIntensity={1.4}
            />
          </mesh>

          {/* 24K Gold Ear Sensor Pods */}
          <mesh position={[-0.74, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.16, 0.16, 0.1, 24]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.16} envMapIntensity={2.2} />
          </mesh>
          <mesh position={[0.74, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.16, 0.16, 0.1, 24]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.16} envMapIntensity={2.2} />
          </mesh>

          {/* Dark Glossy Optical Visor + Gold Bezel */}
          <mesh position={[0, 0.02, 0.48]} scale={[1.08, 0.62, 0.45]}>
            <sphereGeometry args={[0.46, 32, 32]} />
            <meshPhysicalMaterial color="#181512" metalness={0.2} roughness={0.06} clearcoat={1} />
          </mesh>
          <mesh position={[0, 0.02, 0.52]} scale={[1.12, 0.66, 0.5]}>
            <torusGeometry args={[0.41, 0.022, 16, 64]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.98} roughness={0.14} envMapIntensity={2.3} />
          </mesh>

          {/* Glowing Warm-Gold LED Eyes */}
          <mesh ref={leftEyeRef} position={[-0.19, 0.03, 0.68]}>
            <capsuleGeometry args={[0.048, 0.065, 8, 16]} />
            <meshStandardMaterial
              color="#FFE79E"
              emissive="#E5A93B"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
          <mesh ref={rightEyeRef} position={[0.19, 0.03, 0.68]}>
            <capsuleGeometry args={[0.048, 0.065, 8, 16]} />
            <meshStandardMaterial
              color="#FFE79E"
              emissive="#E5A93B"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Sculpted Porcelain Torso + Crystal AI Reactor */}
        <group ref={torsoRef} position={[0, -0.32, 0]}>
          {/* 24K Gold Neck Collar */}
          <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.36, 0.045, 20, 48]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.15} envMapIntensity={2.2} />
          </mesh>

          {/* Main Tapered Porcelain Body */}
          <mesh castShadow>
            <cylinderGeometry args={[0.52, 0.28, 0.92, 36]} />
            <meshPhysicalMaterial
              color="#FAF7F0"
              metalness={0.05}
              roughness={0.16}
              clearcoat={1}
              envMapIntensity={1.3}
            />
          </mesh>
          <mesh position={[0, -0.46, 0]}>
            <sphereGeometry args={[0.28, 28, 28]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.95} roughness={0.18} envMapIntensity={2.1} />
          </mesh>

          {/* Refractive Chest AI Neural Reactor */}
          <group ref={crystalCoreRef} position={[0, 0.08, 0.36]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.06]}>
              <torusGeometry args={[0.26, 0.025, 16, 48]} />
              <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.3} />
            </mesh>
            <mesh>
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial
                color="#ECCB69"
                emissive="#D4A23A"
                emissiveIntensity={1.6}
                metalness={0.9}
                roughness={0.12}
              />
            </mesh>
            <mesh>
              <icosahedronGeometry args={[0.24, 0]} />
              <MeshTransmissionMaterial
                backside
                samples={4}
                resolution={128}
                thickness={0.75}
                roughness={0.05}
                transmission={0.95}
                ior={1.48}
                color="#FFFDF8"
                attenuationColor="#F3D98B"
                attenuationDistance={1.8}
              />
            </mesh>
          </group>
        </group>

        {/* Left & Right Floating Articulated Arms */}
        <group ref={leftArmRef} position={[-0.86, -0.32, 0.05]} rotation={[0, 0, 0.12]}>
          <mesh>
            <capsuleGeometry args={[0.11, 0.42, 12, 24]} />
            <meshPhysicalMaterial color="#FCFBF7" metalness={0.05} roughness={0.16} clearcoat={1} />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <cylinderGeometry args={[0.125, 0.125, 0.08, 24]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.15} envMapIntensity={2.2} />
          </mesh>
        </group>

        <group ref={rightArmRef} position={[0.86, -0.32, 0.05]} rotation={[0, 0, -0.12]}>
          <mesh>
            <capsuleGeometry args={[0.11, 0.42, 12, 24]} />
            <meshPhysicalMaterial color="#FCFBF7" metalness={0.05} roughness={0.16} clearcoat={1} />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <cylinderGeometry args={[0.125, 0.125, 0.08, 24]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.15} envMapIntensity={2.2} />
          </mesh>
        </group>

        {/* Expanding Golden Neural Scanner Pulse Ring */}
        <mesh ref={scanRingRef} position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]} scale={0.01}>
          <torusGeometry args={[1.05, 0.02, 12, 64]} />
          <meshBasicMaterial color="#C79738" transparent opacity={0} />
        </mesh>
      </group>
    </group>
  );
}
