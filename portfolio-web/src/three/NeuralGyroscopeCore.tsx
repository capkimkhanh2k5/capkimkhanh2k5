import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { spatialStore } from '../lib/spatialStore';

const ORBITAL_ANGLES = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

export function NeuralGyroscopeCore() {
  const { size } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const innerNucleusRef = useRef<THREE.Group>(null);
  const ringOneRef = useRef<THREE.Group>(null);
  const ringTwoRef = useRef<THREE.Group>(null);
  const ringThreeRef = useRef<THREE.Group>(null);

  const explodeProgressRef = useRef(0);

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

    // 1. Scroll-driven position & scale choreography across the single page
    let targetX = isMobile ? 0 : 2.35;
    let targetY = isMobile ? 1.05 : 0.1;
    let targetZ = 0;
    let targetScale = isMobile ? 0.72 : 1.12;

    if (scroll < 0.25) {
      const k = scroll / 0.25;
      targetX = THREE.MathUtils.lerp(isMobile ? 0 : 2.35, isMobile ? 0 : -4.2, k);
      targetY = THREE.MathUtils.lerp(isMobile ? 1.05 : 0.1, isMobile ? 2.0 : 1.9, k);
      targetZ = THREE.MathUtils.lerp(0, -3.4, k);
      targetScale = THREE.MathUtils.lerp(isMobile ? 0.72 : 1.12, isMobile ? 0.38 : 0.46, k);
    } else if (scroll < 0.55) {
      const k = (scroll - 0.25) / 0.3;
      targetX = THREE.MathUtils.lerp(isMobile ? 0 : -4.2, isMobile ? -1.4 : -3.9, k);
      targetY = THREE.MathUtils.lerp(isMobile ? 2.0 : 1.9, isMobile ? 1.9 : 1.55, k);
      targetZ = THREE.MathUtils.lerp(-3.4, -3.1, k);
      targetScale = THREE.MathUtils.lerp(isMobile ? 0.38 : 0.46, isMobile ? 0.36 : 0.5, k);
    } else {
      const k = Math.min(1, (scroll - 0.55) / 0.45);
      targetX = THREE.MathUtils.lerp(isMobile ? -1.4 : -3.9, isMobile ? 0 : 2.6, k);
      targetY = THREE.MathUtils.lerp(isMobile ? 1.9 : 1.55, isMobile ? 1.5 : 0.35, k);
      targetZ = THREE.MathUtils.lerp(-3.1, -1.2, k);
      targetScale = THREE.MathUtils.lerp(isMobile ? 0.36 : 0.5, isMobile ? 0.48 : 0.82, k);
    }

    if (shadowRef.current) {
      shadowRef.current.position.x = rootRef.current ? rootRef.current.position.x : targetX;
      shadowRef.current.position.y = (rootRef.current ? rootRef.current.position.y : targetY) - 2.65;
      shadowRef.current.position.z = rootRef.current ? rootRef.current.position.z : targetZ;
      shadowMaterial.uniforms.uOpacity!.value = scroll < 0.2 ? 0.2 * (1 - scroll / 0.2) : 0.0;
    }

    // 2. Momentum inertia for 360-degree user pointer drag
    if (!spatialStore.isDragging) {
      spatialStore.dragRotation.y += spatialStore.dragVelocity.y;
      spatialStore.dragRotation.x += spatialStore.dragVelocity.x;
      spatialStore.dragVelocity.x *= 0.92;
      spatialStore.dragVelocity.y *= 0.92;
    }

    const pulseAge = performance.now() - spatialStore.ragPulseTimestamp;
    const pulseBoost = pulseAge < 1200 ? Math.sin((pulseAge / 1200) * Math.PI) * 0.16 : 0;

    if (rootRef.current) {
      rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, targetX, dt * 4.2);
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetY + (spatialStore.reducedMotion ? 0 : Math.sin(t * 0.9) * 0.08),
        dt * 4.2
      );
      rootRef.current.position.z = THREE.MathUtils.lerp(rootRef.current.position.z, targetZ, dt * 4.2);

      const finalScale = targetScale + pulseBoost;
      rootRef.current.scale.setScalar(THREE.MathUtils.lerp(rootRef.current.scale.x, finalScale, dt * 5));

      const targetRotX = spatialStore.dragRotation.x + spatialStore.pointerNDC.y * -0.18;
      const targetRotY =
        spatialStore.dragRotation.y +
        spatialStore.pointerNDC.x * 0.28 +
        (spatialStore.reducedMotion ? 0 : t * 0.16);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, dt * 5.5);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, dt * 5.5);
    }

    // 3. Deconstruct / Explode 3D rings cleanly
    const targetExplode = spatialStore.isDeconstructed ? 1 : 0;
    explodeProgressRef.current = THREE.MathUtils.lerp(explodeProgressRef.current, targetExplode, dt * 4.8);
    const exp = explodeProgressRef.current;

    if (crystalRef.current && !spatialStore.reducedMotion) {
      crystalRef.current.rotation.y = -t * 0.25;
      crystalRef.current.rotation.z = Math.sin(t * 0.4) * 0.15;
    }

    if (innerNucleusRef.current && !spatialStore.reducedMotion) {
      innerNucleusRef.current.rotation.y = t * 0.65;
      innerNucleusRef.current.rotation.x = t * 0.35;
    }

    if (ringOneRef.current) {
      ringOneRef.current.scale.setScalar(1 + exp * 0.22);
      ringOneRef.current.position.z = exp * 0.65;
      if (!spatialStore.reducedMotion) {
        ringOneRef.current.rotation.z = t * 0.34;
        ringOneRef.current.rotation.x = 0.65 + Math.sin(t * 0.45) * 0.18;
      }
    }

    if (ringTwoRef.current) {
      ringTwoRef.current.scale.setScalar(1 + exp * 0.34);
      ringTwoRef.current.position.z = -exp * 0.15;
      if (!spatialStore.reducedMotion) {
        ringTwoRef.current.rotation.y = -t * 0.28;
        ringTwoRef.current.rotation.z = -0.55 + Math.cos(t * 0.38) * 0.18;
      }
    }

    if (ringThreeRef.current) {
      ringThreeRef.current.scale.setScalar(1 + exp * 0.46);
      ringThreeRef.current.position.z = -exp * 0.78;
      if (!spatialStore.reducedMotion) {
        ringThreeRef.current.rotation.x = 1.15 + Math.sin(t * 0.25) * 0.2;
        ringThreeRef.current.rotation.y = t * 0.2;
      }
    }
  });

  return (
    <group>
      <mesh ref={shadowRef} position={[2.35, -2.55, 0]} rotation={[-Math.PI / 2, 0, 0]} material={shadowMaterial}>
        <planeGeometry args={[5.2, 5.2]} />
      </mesh>
      <group ref={rootRef} position={[2.35, 0.1, 0]}>
      {/* Inner glowing 24K Gold Neural Nucleus */}
      <group ref={innerNucleusRef}>
        <mesh castShadow>
          <octahedronGeometry args={[0.62, 0]} />
          <meshPhysicalMaterial
            color="#D4A23A"
            emissive="#A67418"
            emissiveIntensity={0.42}
            metalness={1}
            roughness={0.14}
            clearcoat={1}
            envMapIntensity={2.4}
          />
        </mesh>

        <mesh>
          <icosahedronGeometry args={[0.88, 1]} />
          <meshStandardMaterial
            color="#C79738"
            metalness={0.95}
            roughness={0.22}
            wireframe
          />
        </mesh>
      </group>

      {/* Outer Optical Refractive Crystal Shell */}
      <mesh ref={crystalRef}>
        <icosahedronGeometry args={[1.26, 0]} />
        <MeshTransmissionMaterial
          backside
          samples={6}
          resolution={256}
          thickness={1.15}
          roughness={0.05}
          transmission={0.96}
          ior={1.5}
          chromaticAberration={0.035}
          anisotropy={0.2}
          distortion={0.08}
          color="#FFFDF8"
          attenuationColor="#F3D98B"
          attenuationDistance={2.8}
        />
      </mesh>

      {/* Gimbal Ring 1 — Brushed 24K Gold */}
      <group ref={ringOneRef} rotation={[0.65, 0.2, 0]}>
        <mesh castShadow>
          <torusGeometry args={[1.76, 0.048, 24, 96]} />
          <meshPhysicalMaterial
            color="#D8AB48"
            metalness={0.96}
            roughness={0.16}
            clearcoat={0.9}
            envMapIntensity={2.2}
          />
        </mesh>
        {ORBITAL_ANGLES.map((ang) => (
          <mesh
            key={`r1-${ang}`}
            position={[Math.cos(ang) * 1.76, Math.sin(ang) * 1.76, 0]}
          >
            <sphereGeometry args={[0.095, 24, 24]} />
            <meshPhysicalMaterial
              color="#FFFDF7"
              metalness={0.1}
              roughness={0.12}
              clearcoat={1}
            />
          </mesh>
        ))}
      </group>

      {/* Gimbal Ring 2 — Satin Porcelain & Gold Collars */}
      <group ref={ringTwoRef} rotation={[-0.55, 0.7, 0]}>
        <mesh castShadow>
          <torusGeometry args={[2.18, 0.042, 24, 96]} />
          <meshPhysicalMaterial
            color="#F4EFE4"
            metalness={0.15}
            roughness={0.2}
            clearcoat={1}
            envMapIntensity={1.6}
          />
        </mesh>
        {[0, Math.PI].map((ang) => (
          <mesh
            key={`r2-${ang}`}
            position={[Math.cos(ang) * 2.18, Math.sin(ang) * 2.18, 0]}
          >
            <octahedronGeometry args={[0.14, 0]} />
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

      {/* Gimbal Ring 3 — Outer Champagne Gold Horizon Ring */}
      <group ref={ringThreeRef} rotation={[1.15, -0.35, 0]}>
        <mesh>
          <torusGeometry args={[2.62, 0.032, 20, 112]} />
          <meshPhysicalMaterial
            color="#C79738"
            metalness={0.94}
            roughness={0.22}
            clearcoat={0.7}
            envMapIntensity={2.1}
          />
        </mesh>
        {[Math.PI * 0.25, Math.PI * 1.25].map((ang) => (
          <mesh
            key={`r3-${ang}`}
            position={[Math.cos(ang) * 2.62, Math.sin(ang) * 2.62, 0]}
          >
            <sphereGeometry args={[0.08, 20, 20]} />
            <meshPhysicalMaterial
              color="#E7C66E"
              metalness={1}
              roughness={0.12}
              envMapIntensity={2.5}
            />
          </mesh>
        ))}
      </group>
      </group>
    </group>
  );
}
