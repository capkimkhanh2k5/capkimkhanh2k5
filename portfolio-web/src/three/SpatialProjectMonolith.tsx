import { useEffect, useState } from 'react';
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { PROJECT_CLUSTERS } from '../data/profileData';
import { spatialStore } from '../lib/spatialStore';

export function SpatialProjectMonolith() {
  const { size } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const [textures, setTextures] = useState<(THREE.Texture | null)[]>(
    () => PROJECT_CLUSTERS.map(() => null)
  );
  const [activeIdx, setActiveIdx] = useState<number>(spatialStore.activeProjectIndex);
  const flipPulseRef = useRef(0);
  const lastIdxRef = useRef(spatialStore.activeProjectIndex);

  useEffect(() => {
    let isCancelled = false;
    const loader = new THREE.TextureLoader();
    const loaded: THREE.Texture[] = [];

    PROJECT_CLUSTERS.forEach((proj, idx) => {
      loader.load(
        proj.image,
        (tex) => {
          if (isCancelled) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          loaded.push(tex);
          setTextures((prev) => {
            const copy = [...prev];
            copy[idx] = tex;
            return copy;
          });
        },
        undefined,
        () => {
          // Gracefully keep null fallback if texture has not generated yet
        }
      );
    });

    const unsub = spatialStore.subscribe(() => {
      setActiveIdx(spatialStore.activeProjectIndex);
    });

    return () => {
      isCancelled = true;
      unsub();
      loaded.forEach((tex) => tex.dispose());
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const scroll = spatialStore.scrollProgress;
    const isMobile = size.width < 768;

    // Visible primarily during the Projects Showcase zone (scroll ~ 0.58 .. 0.86)
    const inView = scroll > 0.58 && scroll < 0.86;
    if (lastIdxRef.current !== activeIdx) {
      lastIdxRef.current = activeIdx;
      flipPulseRef.current = Math.PI * 2;
    }
    flipPulseRef.current = THREE.MathUtils.lerp(flipPulseRef.current, 0, dt * 5.2);

    if (!groupRef.current) return;

    const targetScale = inView ? (isMobile ? 0.5 : 0.76) : 0.001;
    const targetX = isMobile ? 0 : 2.82;
    const targetY = inView ? (isMobile ? 1.45 : -0.1) : -3.4;
    const targetZ = inView ? 0.35 : -2.5;

    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, dt * 4.5)
    );
    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, dt * 4.5);
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY + (spatialStore.reducedMotion ? 0 : Math.sin(t * 1.1) * 0.07),
      dt * 4.5
    );
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, dt * 4.5);

    const tiltY = spatialStore.pointerNDC.x * 0.24 - 0.18 + flipPulseRef.current;
    const tiltX = spatialStore.pointerNDC.y * -0.14 + 0.04;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, tiltY, dt * 5);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, tiltX, dt * 5);
  });

  const activeTexture = textures[activeIdx] ?? null;

  return (
    <group ref={groupRef} position={[2.35, -3.4, -2.5]} scale={0.001}>
      {/* Brushed 24K Gold Monolith Frame */}
      <RoundedBox args={[3.55, 2.28, 0.14]} radius={0.05} smoothness={4} castShadow>
        <meshPhysicalMaterial
          color="#D4A23A"
          metalness={0.96}
          roughness={0.18}
          clearcoat={0.9}
          envMapIntensity={2.2}
        />
      </RoundedBox>

      {/* Recessed Porcelain Bezel clearly proud of front face */}
      <mesh position={[0, 0, 0.074]}>
        <planeGeometry args={[3.38, 2.12]} />
        <meshStandardMaterial color="#FCFBF7" roughness={0.35} metalness={0.05} />
      </mesh>

      {/* Live Project Artwork Surface (key forces shader recompile when texture binds) */}
      <mesh position={[0, 0, 0.082]}>
        <planeGeometry args={[3.26, 2.02]} />
        <meshBasicMaterial
          key={`artwork-${activeIdx}-${Boolean(activeTexture)}`}
          map={activeTexture}
          color={activeTexture ? '#FFFFFF' : '#F4F1EA'}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
