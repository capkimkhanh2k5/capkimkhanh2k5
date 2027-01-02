import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { spatialStore } from '../lib/spatialStore';

const ORBITAL_ANGLES = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
const DEGREE_TICKS = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2);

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
    float sweep = 0.55 + 0.45 * sin(vUv.x * 38.0 - uTime * 2.8);
    vec3 gold = vec3(0.84, 0.65, 0.24);
    float alpha = (0.28 + fresnel * 0.65) * sweep * uOpacity;
    gl_FragColor = vec4(gold, alpha);
  }
`;

export function UnifiedOpticalNeuralCore() {
  const { size } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const innerNucleusRef = useRef<THREE.Group>(null);
  const ringOneRef = useRef<THREE.Group>(null);
  const ringTwoRef = useRef<THREE.Group>(null);
  const ringThreeRef = useRef<THREE.Group>(null);

  const smoothVisRef = useRef(1);
  const explodeProgressRef = useRef(0);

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
            float alpha = pow(max(0.0, 1.0 - d), 2.2) * uOpacity;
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
          uOpacity: { value: 0.62 },
        },
      }),
    []
  );

  useEffect(() => {
    return () => {
      shadowMaterial.dispose();
      holoRingMaterial.dispose();
    };
  }, [shadowMaterial, holoRingMaterial]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const isDesktop = size.width >= 1024;
    const damp = spatialStore.reducedMotion ? 1 : 1 - Math.exp(-dt * 8.0);

    // Pure monotonic fade from Hero (#top) -> cleanly hides below Hero so 3D rings never overlap sections
    smoothVisRef.current = THREE.MathUtils.lerp(
      smoothVisRef.current,
      spatialStore.heroVisibility,
      Math.min(1, dt * 16)
    );
    const w = smoothVisRef.current;

    holoRingMaterial.uniforms.uTime!.value = t;
    holoRingMaterial.uniforms.uOpacity!.value = 0.62 * w;

    if (!spatialStore.isDragging) {
      spatialStore.dragRotation.y += spatialStore.dragVelocity.y;
      spatialStore.dragRotation.x += spatialStore.dragVelocity.x;
      spatialStore.dragVelocity.x *= 0.92;
      spatialStore.dragVelocity.y *= 0.92;
    }

    const baseX = isDesktop ? 2.4 : 0;
    const baseY = isDesktop ? 0.06 : 1.1;
    const hoverBob = spatialStore.reducedMotion ? 0 : Math.sin(t * 0.95) * 0.075;

    if (rootRef.current) {
      rootRef.current.visible = w > 0.015;
      rootRef.current.position.x = baseX;
      rootRef.current.position.y = baseY + hoverBob + (1 - w) * 1.15;
      rootRef.current.position.z = (1 - w) * -2.6;
      rootRef.current.scale.setScalar((isDesktop ? 1.06 : 0.68) * Math.max(0.001, w));

      const targetRotX = spatialStore.dragRotation.x + spatialStore.pointerNDC.y * -0.16;
      const targetRotY =
        spatialStore.dragRotation.y +
        spatialStore.pointerNDC.x * 0.25 +
        (spatialStore.reducedMotion ? 0 : t * 0.16);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, damp);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, damp);
    }

    if (shadowRef.current) {
      shadowRef.current.visible = w > 0.05;
      shadowRef.current.position.set(baseX, baseY - 2.55, 0);
      shadowMaterial.uniforms.uOpacity!.value = 0.16 * w;
    }

    const targetExplode = spatialStore.isDeconstructed ? 1 : 0;
    explodeProgressRef.current = THREE.MathUtils.lerp(explodeProgressRef.current, targetExplode, damp);
    const exp = explodeProgressRef.current;

    if (crystalRef.current && !spatialStore.reducedMotion) {
      crystalRef.current.rotation.y = -t * 0.25;
      crystalRef.current.rotation.z = Math.sin(t * 0.42) * 0.14;
    }

    if (innerNucleusRef.current && !spatialStore.reducedMotion) {
      innerNucleusRef.current.rotation.y = t * 0.68;
      innerNucleusRef.current.rotation.x = t * 0.36;
    }

    if (ringOneRef.current) {
      ringOneRef.current.scale.setScalar(1 + exp * 0.22);
      ringOneRef.current.position.z = exp * 0.58;
      if (!spatialStore.reducedMotion) {
        ringOneRef.current.rotation.z = t * 0.34;
        ringOneRef.current.rotation.x = 0.65 + Math.sin(t * 0.45) * 0.16;
      }
    }

    if (ringTwoRef.current) {
      ringTwoRef.current.scale.setScalar(1 + exp * 0.34);
      ringTwoRef.current.position.z = -exp * 0.14;
      if (!spatialStore.reducedMotion) {
        ringTwoRef.current.rotation.y = -t * 0.28;
        ringTwoRef.current.rotation.z = -0.55 + Math.cos(t * 0.38) * 0.16;
      }
    }

    if (ringThreeRef.current) {
      ringThreeRef.current.scale.setScalar(1 + exp * 0.45);
      ringThreeRef.current.position.z = -exp * 0.68;
      if (!spatialStore.reducedMotion) {
        ringThreeRef.current.rotation.x = 1.15 + Math.sin(t * 0.25) * 0.18;
        ringThreeRef.current.rotation.y = t * 0.2;
      }
    }
  });

  return (
    <group>
      <mesh ref={shadowRef} position={[2.4, -2.55, 0]} rotation={[-Math.PI / 2, 0, 0]} material={shadowMaterial}>
        <planeGeometry args={[5.2, 5.2]} />
      </mesh>

      <group ref={rootRef} position={[2.4, 0.06, 0]}>
        {/* Inner glowing 24K Gold Neural Nucleus */}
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

        {/* Outer Optical Refractive Crystal Shell */}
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
      </group>
    </group>
  );
}
