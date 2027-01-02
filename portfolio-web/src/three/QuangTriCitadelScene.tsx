import type { ComponentRef, PointerEvent as ReactPointerEvent } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { spatialStore } from '../lib/spatialStore';

const SKY_LANTERN_COUNT = 112;
const MOAT_LOTUS_COUNT = 24;

const BASTION_CORNERS: [number, number][] = [
  [4.05, 4.05],
  [-4.05, 4.05],
  [4.05, -4.05],
  [-4.05, -4.05],
];

// Outward-facing local +Z for all four gates: Front (+Z), Back (-Z), Right (+X), Left (-X)
const GATE_TRANSFORMS: { pos: [number, number, number]; rotY: number; bridgePos: [number, number, number] }[] = [
  { pos: [0, 0.12, 4.0], rotY: 0, bridgePos: [0, 0.11, 4.95] },
  { pos: [0, 0.12, -4.0], rotY: Math.PI, bridgePos: [0, 0.11, -4.95] },
  { pos: [4.0, 0.12, 0], rotY: Math.PI / 2, bridgePos: [4.95, 0.11, 0] },
  { pos: [-4.0, 0.12, 0], rotY: -Math.PI / 2, bridgePos: [-4.95, 0.11, 0] },
];

const LANTERN_PILLARS: [number, number][] = [
  [-0.72, 3.15],
  [0.72, 3.15],
  [-0.72, 2.55],
  [0.72, 2.55],
  [-0.72, 1.95],
  [0.72, 1.95],
  [-0.72, -2.05],
  [0.72, -2.05],
  [-0.72, -2.85],
  [0.72, -2.85],
  [-2.35, -0.72],
  [2.35, -0.72],
];

const HERITAGE_TREES: { pos: [number, number]; scale: number }[] = [
  { pos: [-1.55, 2.95], scale: 1.05 },
  { pos: [1.55, 2.95], scale: 1.0 },
  { pos: [-1.55, 1.95], scale: 0.96 },
  { pos: [1.55, 1.95], scale: 1.08 },
  { pos: [-1.55, -2.2], scale: 1.04 },
  { pos: [1.55, -2.2], scale: 0.98 },
  { pos: [-2.55, 2.55], scale: 1.15 },
  { pos: [2.55, 2.55], scale: 1.12 },
  { pos: [-2.55, -2.55], scale: 1.18 },
  { pos: [2.55, -2.55], scale: 1.1 },
  { pos: [-2.75, 1.05], scale: 0.92 },
  { pos: [2.75, 1.05], scale: 0.95 },
];

const BRIDGE_FINIALS: [number, number][] = [
  [-0.6, 0.98],
  [0.6, 0.98],
  [-0.6, -0.98],
  [0.6, -0.98],
];

const WATCHTOWER_COLUMNS: [number, number][] = [
  [-0.58, -0.26],
  [0.58, -0.26],
  [-0.58, 0.26],
  [0.58, 0.26],
];

const MONUMENT_PILLARS = Array.from({ length: 8 }, (_, idx) => {
  const angle = (idx / 8) * Math.PI * 2 + Math.PI / 8;
  return [Math.cos(angle) * 0.88, Math.sin(angle) * 0.88] as [number, number];
});

interface CitadelSanctuaryProps {
  isBurstActiveRef: { current: boolean };
}

function HeritageTree({ position, scale }: { position: [number, number]; scale: number }) {
  return (
    <group position={[position[0], 0.12, position[1]]} scale={scale}>
      {/* Brushed bronze-gold trunk */}
      <mesh position={[0, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.042, 0.068, 0.68, 8]} />
        <meshStandardMaterial color="#B58E47" roughness={0.48} metalness={0.55} />
      </mesh>
      {/* Layered porcelain & champagne foliage canopy */}
      <mesh position={[0, 0.8, 0]} castShadow>
        <icosahedronGeometry args={[0.36, 1]} />
        <meshStandardMaterial color="#F2ECDF" roughness={0.62} metalness={0.08} />
      </mesh>
      <mesh position={[0.16, 0.96, 0.08]} castShadow>
        <sphereGeometry args={[0.22, 14, 12]} />
        <meshStandardMaterial color="#E9D6A5" roughness={0.44} metalness={0.32} />
      </mesh>
      <mesh position={[-0.14, 0.92, -0.1]}>
        <sphereGeometry args={[0.2, 14, 12]} />
        <meshStandardMaterial color="#FBF8F1" roughness={0.58} metalness={0.05} />
      </mesh>
    </group>
  );
}

function CitadelSanctuaryWorld({ isBurstActiveRef }: CitadelSanctuaryProps) {
  const skyLanternsRef = useRef<THREE.InstancedMesh>(null);
  const moatLotusRef = useRef<THREE.InstancedMesh>(null);
  const spireGlowRef = useRef<THREE.Mesh>(null);
  const spireLightRef = useRef<THREE.PointLight>(null);
  const burstRingRef = useRef<THREE.Mesh>(null);
  const smoothProgressRef = useRef(spatialStore.citadelProgress);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const upAxis = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const tempTarget = useMemo(() => new THREE.Vector3(), []);
  const tempDir = useMemo(() => new THREE.Vector3(), []);
  const tempRight = useMemo(() => new THREE.Vector3(), []);
  const finalLook = useMemo(() => new THREE.Vector3(), []);

  const camCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0, 7.2, 12.6),
          new THREE.Vector3(0, 2.2, 8.1),
          new THREE.Vector3(0, 0.82, 5.55),
          new THREE.Vector3(0, 0.72, 3.98),
          new THREE.Vector3(0, 0.68, 2.65),
          new THREE.Vector3(0.22, 0.64, 2.08),
        ],
        false,
        'centripetal'
      ),
    []
  );

  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0, 0.4, 0.2),
          new THREE.Vector3(0, 0.82, 2.6),
          new THREE.Vector3(0, 0.82, 1.2),
          new THREE.Vector3(0, 0.88, 0.2),
          new THREE.Vector3(0, 1.08, 0),
          new THREE.Vector3(0, 1.38, 0),
        ],
        false,
        'centripetal'
      ),
    []
  );

  const skyLanternSeeds = useMemo(
    () =>
      Array.from({ length: SKY_LANTERN_COUNT }, (_, i) => ({
        angle: (i / SKY_LANTERN_COUNT) * Math.PI * 2 + (i % 7) * 0.37,
        radius: 0.42 + ((i * 41) % 100) / 36,
        speed: 0.14 + ((i * 19) % 100) / 480,
        phase: (i * 0.6180339) % 1,
        size: 0.038 + ((i * 13) % 10) * 0.0055,
      })),
    []
  );

  const moatLotusSeeds = useMemo(() => {
    const items: { x: number; z: number; phase: number; scale: number }[] = [];
    for (let i = 0; i < MOAT_LOTUS_COUNT; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const laneIdx = Math.floor(i / 2);
      const t = laneIdx / (MOAT_LOTUS_COUNT / 2 - 1);
      const x = side * (0.98 + t * 2.65);
      const z = 4.38 + ((laneIdx * 37) % 100) / 86;
      items.push({
        x,
        z,
        phase: (i * 0.73) % (Math.PI * 2),
        scale: 0.78 + ((i * 29) % 10) * 0.045,
      });
    }
    return items;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const nowMs = performance.now();

    // Scroll-driven spline interpolation with smooth damping
    const dampAlpha = spatialStore.reducedMotion ? 1 : 1 - Math.exp(-dt * 6.5);
    smoothProgressRef.current = THREE.MathUtils.lerp(
      smoothProgressRef.current,
      spatialStore.citadelProgress,
      dampAlpha
    );
    const u = Math.min(1, Math.max(0, smoothProgressRef.current));

    camCurve.getPointAt(u, tempPos);
    tempPos.y = Math.max(0.58, tempPos.y);
    state.camera.position.copy(tempPos);

    // Apply direct drag-to-look-around yaw/pitch + gentle pointer parallax
    lookCurve.getPointAt(u, tempTarget);
    tempDir.subVectors(tempTarget, tempPos);
    const lookDist = Math.max(0.5, tempDir.length());
    tempDir.normalize();

    const yaw = spatialStore.citadelLookYaw + spatialStore.pointerNDC.x * 0.08;
    const pitch = spatialStore.citadelLookPitch + spatialStore.pointerNDC.y * 0.05;

    tempDir.applyAxisAngle(upAxis, yaw);
    tempRight.crossVectors(tempDir, upAxis).normalize();
    if (tempRight.lengthSq() > 0.0001) {
      tempDir.applyAxisAngle(tempRight, pitch);
    }

    finalLook.copy(tempPos).addScaledVector(tempDir, lookDist);
    state.camera.lookAt(finalLook);

    // Gratitude lantern burst envelope (3.5 seconds after user clicks trigger)
    const burstAgeSec =
      spatialStore.citadelBurstTimestamp > 0
        ? (nowMs - spatialStore.citadelBurstTimestamp) / 1000
        : 999;
    const isBursting = burstAgeSec >= 0 && burstAgeSec < 3.5;
    isBurstActiveRef.current = isBursting;
    const burstFactor = isBursting ? Math.sin((burstAgeSec / 3.5) * Math.PI) : 0;

    // Sacred Flame Spire breathing pulse
    if (spireGlowRef.current) {
      const basePulse = spatialStore.reducedMotion ? 1 : 1 + Math.sin(t * 2.6) * 0.14;
      spireGlowRef.current.scale.setScalar(basePulse + burstFactor * 0.45);
      spireGlowRef.current.rotation.y = spatialStore.reducedMotion ? 0 : t * 0.9;
    }
    if (spireLightRef.current) {
      spireLightRef.current.intensity = 2.6 + burstFactor * 3.8;
    }

    // Expanding golden gratitude ripple ring across the courtyard floor
    if (burstRingRef.current) {
      const mat = burstRingRef.current.material as THREE.MeshBasicMaterial;
      if (isBursting && !spatialStore.reducedMotion) {
        const ringT = Math.min(1, burstAgeSec / 2.2);
        const scale = 1 + ringT * 3.9;
        burstRingRef.current.scale.set(scale, scale, 1);
        burstRingRef.current.visible = ringT < 1;
        mat.opacity = (1 - ringT) * 0.72;
      } else {
        burstRingRef.current.visible = false;
        mat.opacity = 0;
      }
    }

    // 112 ascending sky hoa đăng lanterns
    if (skyLanternsRef.current) {
      const speedBoost = 1 + burstFactor * 1.45;
      skyLanternSeeds.forEach((seed, idx) => {
        const life = spatialStore.reducedMotion
          ? seed.phase
          : (t * seed.speed * speedBoost + seed.phase) % 1;
        const y = 0.55 + life * 4.4;
        const sway = Math.sin(t * 1.2 + idx * 0.9) * 0.16;
        const r = seed.radius * (0.55 + life * 0.9);
        const spin = spatialStore.reducedMotion ? 0 : t * 0.11;
        dummy.position.set(
          Math.cos(seed.angle + spin) * r + sway,
          y,
          Math.sin(seed.angle + spin) * r
        );
        const envelope = Math.sin(life * Math.PI);
        const scale = seed.size * envelope * (24 + burstFactor * 12);
        dummy.scale.setScalar(Math.max(0.001, scale));
        dummy.rotation.set(0, t * 0.5 + idx, 0);
        dummy.updateMatrix();
        skyLanternsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      skyLanternsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 24 floating golden lotus lights along the front moat
    if (moatLotusRef.current) {
      moatLotusSeeds.forEach((seed, idx) => {
        const bob = spatialStore.reducedMotion ? 0 : Math.sin(t * 1.7 + seed.phase) * 0.015;
        dummy.position.set(seed.x, 0.045 + bob, seed.z);
        dummy.scale.setScalar(seed.scale * (1 + burstFactor * 0.3));
        dummy.rotation.set(0, seed.phase + (spatialStore.reducedMotion ? 0 : t * 0.25), 0);
        dummy.updateMatrix();
        moatLotusRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      moatLotusRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Warm Porcelain Ground Plinth & 24K Gold Perimeter Frame */}
      <mesh position={[0, -0.24, 0]} receiveShadow>
        <boxGeometry args={[20, 0.36, 20]} />
        <meshStandardMaterial color="#F5F0E6" roughness={0.7} metalness={0.04} />
      </mesh>
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[20.14, 0.04, 20.14]} />
        <meshPhysicalMaterial color="#D4A23A" metalness={0.94} roughness={0.22} envMapIntensity={2} />
      </mesh>

      {/* Reflective Translucent Jade-Ivory Moat (Hào nước quanh thành) */}
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[11.6, 0.06, 11.6]} />
        <meshPhysicalMaterial
          color="#DCEBE7"
          roughness={0.06}
          metalness={0.14}
          clearcoat={1}
          envMapIntensity={1.8}
        />
      </mesh>

      {/* Inner Citadel Island & Courtyard Floor (top at y = 0.12) */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[8.2, 0.18, 8.2]} />
        <meshStandardMaterial color="#FCFBF7" roughness={0.55} />
      </mesh>

      {/* 4 Square Vauban Curtain Walls, Moat Bridges & True Open Walk-Through Archway Gates */}
      {GATE_TRANSFORMS.map(({ pos, rotY, bridgePos }, i) => (
        <group key={`gate-side-${i}`}>
          {/* Bridge Crossing the Moat (top y = 0.15, clear walkway width 1.12) */}
          <group position={bridgePos} rotation={[0, rotY, 0]}>
            <mesh receiveShadow>
              <boxGeometry args={[1.32, 0.08, 2.15]} />
              <meshStandardMaterial color="#F3EDE0" roughness={0.52} />
            </mesh>
            {/* Left & Right 24K Gold Balustrades */}
            <mesh position={[-0.6, 0.14, 0]}>
              <boxGeometry args={[0.08, 0.24, 2.08]} />
              <meshPhysicalMaterial color="#C79738" metalness={0.92} roughness={0.2} envMapIntensity={2} />
            </mesh>
            <mesh position={[0.6, 0.14, 0]}>
              <boxGeometry args={[0.08, 0.24, 2.08]} />
              <meshPhysicalMaterial color="#C79738" metalness={0.92} roughness={0.2} envMapIntensity={2} />
            </mesh>
            {/* 4 Golden Lotus Finial Posts */}
            {BRIDGE_FINIALS.map(([fx, fz], fi) => (
              <mesh key={`finial-${i}-${fi}`} position={[fx, 0.28, fz]}>
                <octahedronGeometry args={[0.08, 0]} />
                <meshPhysicalMaterial color="#E5BF60" metalness={0.96} roughness={0.14} envMapIntensity={2.3} />
              </mesh>
            ))}
          </group>

          {/* Curtain Walls & Hollow Arched Gate with 2-Tier Vọng Lâu */}
          <group position={pos} rotation={[0, rotY, 0]}>
            {/* Left & Right Curtain Wall Segments */}
            <mesh position={[-2.42, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[3.04, 0.88, 0.54]} />
              <meshStandardMaterial color="#EDE5D4" roughness={0.56} />
            </mesh>
            <mesh position={[2.42, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[3.04, 0.88, 0.54]} />
              <meshStandardMaterial color="#EDE5D4" roughness={0.56} />
            </mesh>
            {/* 24K Gold Rampart Coping */}
            <mesh position={[-2.42, 0.9, 0]}>
              <boxGeometry args={[3.08, 0.06, 0.6]} />
              <meshPhysicalMaterial color="#C79738" metalness={0.93} roughness={0.19} envMapIntensity={2.1} />
            </mesh>
            <mesh position={[2.42, 0.9, 0]}>
              <boxGeometry args={[3.08, 0.06, 0.6]} />
              <meshPhysicalMaterial color="#C79738" metalness={0.93} roughness={0.19} envMapIntensity={2.1} />
            </mesh>

            {/* Left & Right Gate Piers — Open Tunnel Clearance x in [-0.66, +0.66] */}
            <mesh position={[-0.9, 0.62, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.48, 1.24, 0.78]} />
              <meshStandardMaterial color="#F7F3EA" roughness={0.44} />
            </mesh>
            <mesh position={[0.9, 0.62, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.48, 1.24, 0.78]} />
              <meshStandardMaterial color="#F7F3EA" roughness={0.44} />
            </mesh>
            {/* Gold Base Trim on Gate Piers */}
            <mesh position={[-0.9, 0.06, 0]}>
              <boxGeometry args={[0.54, 0.12, 0.84]} />
              <meshPhysicalMaterial color="#C79738" metalness={0.92} roughness={0.22} />
            </mesh>
            <mesh position={[0.9, 0.06, 0]}>
              <boxGeometry args={[0.54, 0.12, 0.84]} />
              <meshPhysicalMaterial color="#C79738" metalness={0.92} roughness={0.22} />
            </mesh>

            {/* 3 Vaulted 24K Gold Archway Ribs */}
            {[0.36, 0, -0.36].map((az, ri) => (
              <mesh key={`arch-${i}-${ri}`} position={[0, 0.56, az]}>
                <torusGeometry args={[0.66, 0.055, 14, 32, Math.PI]} />
                <meshPhysicalMaterial color="#D4A23A" metalness={0.95} roughness={0.16} envMapIntensity={2.3} />
              </mesh>
            ))}

            {/* Upper Spandrel Blocks safely outside the open arch curve */}
            <mesh position={[-0.58, 1.1, 0]}>
              <boxGeometry args={[0.2, 0.24, 0.74]} />
              <meshStandardMaterial color="#F7F3EA" roughness={0.44} />
            </mesh>
            <mesh position={[0.58, 1.1, 0]}>
              <boxGeometry args={[0.2, 0.24, 0.74]} />
              <meshStandardMaterial color="#F7F3EA" roughness={0.44} />
            </mesh>

            {/* Upper Gate Terrace Platform (bottom at local y = 1.22, world y = 1.34) */}
            <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.36, 0.16, 0.92]} />
              <meshStandardMaterial color="#EFE8D8" roughness={0.46} />
            </mesh>
            <mesh position={[0, 1.38, 0]}>
              <boxGeometry args={[2.44, 0.04, 0.98]} />
              <meshPhysicalMaterial color="#C79738" metalness={0.94} roughness={0.18} envMapIntensity={2.2} />
            </mesh>

            {/* 2-Tier Curved Vọng Lâu Watchtower Pavilion */}
            {WATCHTOWER_COLUMNS.map(([cx, cz], ci) => (
              <mesh key={`col-${i}-${ci}`} position={[cx, 1.62, cz]}>
                <cylinderGeometry args={[0.045, 0.052, 0.48, 10]} />
                <meshPhysicalMaterial color="#D4A23A" metalness={0.95} roughness={0.16} />
              </mesh>
            ))}
            <mesh position={[0, 1.62, 0]}>
              <boxGeometry args={[0.88, 0.44, 0.42]} />
              <meshStandardMaterial color="#FCFBF7" roughness={0.42} />
            </mesh>
            {/* Warm glowing golden lattice plaque */}
            <mesh position={[0, 1.64, 0.22]}>
              <boxGeometry args={[0.42, 0.16, 0.03]} />
              <meshStandardMaterial
                color="#FFE8A3"
                emissive="#D99B26"
                emissiveIntensity={1.4}
                toneMapped={false}
              />
            </mesh>
            {/* Sweeping Lower & Upper 24K Gold Roofs */}
            <mesh position={[0, 1.96, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[0.92, 0.34, 4]} />
              <meshPhysicalMaterial color="#C79738" metalness={0.95} roughness={0.16} envMapIntensity={2.3} />
            </mesh>
            <mesh position={[0, 2.24, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[0.58, 0.28, 4]} />
              <meshPhysicalMaterial color="#E5BF60" metalness={0.97} roughness={0.13} envMapIntensity={2.5} />
            </mesh>
            <mesh position={[0, 2.46, 0]}>
              <octahedronGeometry args={[0.08, 0]} />
              <meshStandardMaterial
                color="#FFF0BC"
                emissive="#E5A93B"
                emissiveIntensity={1.8}
                toneMapped={false}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* 4 Diamond Vauban Corner Bastions */}
      {BASTION_CORNERS.map(([bx, bz], i) => (
        <group key={`bastion-${i}`} position={[bx, 0.12, bz]} rotation={[0, Math.PI / 4, 0]}>
          <mesh position={[0, 0.47, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.48, 0.94, 1.48]} />
            <meshStandardMaterial color="#EAE1CE" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.96, 0]}>
            <boxGeometry args={[1.56, 0.06, 1.56]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.94} roughness={0.18} envMapIntensity={2.1} />
          </mesh>
          {/* Upper Corner Turret */}
          <mesh position={[0, 1.18, 0]}>
            <cylinderGeometry args={[0.26, 0.32, 0.38, 8]} />
            <meshStandardMaterial color="#F7F3EA" roughness={0.44} />
          </mesh>
          <mesh position={[0, 1.46, 0]} rotation={[0, Math.PI / 8, 0]}>
            <coneGeometry args={[0.42, 0.22, 8]} />
            <meshPhysicalMaterial color="#C79738" metalness={0.95} roughness={0.16} />
          </mesh>
        </group>
      ))}

      {/* Inner Courtyard Cross-Axial Ceremonial Avenues & Central Plaza */}
      <mesh position={[0, 0.13, 0]} receiveShadow>
        <boxGeometry args={[7.4, 0.03, 1.04]} />
        <meshStandardMaterial color="#F2ECE0" roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.13, 0]} receiveShadow>
        <boxGeometry args={[1.04, 0.03, 7.4]} />
        <meshStandardMaterial color="#F2ECE0" roughness={0.48} />
      </mesh>
      {/* Thin 24K Gold Avenue Edge Borders */}
      {[-0.54, 0.54].map((offset, bi) => (
        <mesh key={`rail-z-${bi}`} position={[offset, 0.145, 0]}>
          <boxGeometry args={[0.04, 0.015, 7.4]} />
          <meshPhysicalMaterial color="#D4A23A" metalness={0.92} roughness={0.2} />
        </mesh>
      ))}
      {[-0.54, 0.54].map((offset, bi) => (
        <mesh key={`rail-x-${bi}`} position={[0, 0.145, offset]}>
          <boxGeometry args={[7.4, 0.015, 0.04]} />
          <meshPhysicalMaterial color="#D4A23A" metalness={0.92} roughness={0.2} />
        </mesh>
      ))}
      {/* Octagonal Central Golden Plaza */}
      <mesh position={[0, 0.135, 0]} receiveShadow>
        <cylinderGeometry args={[2.1, 2.2, 0.03, 8]} />
        <meshStandardMaterial color="#F6F1E5" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.152, 0]} rotation={[Math.PI / 2, 0, Math.PI / 8]}>
        <torusGeometry args={[2.06, 0.035, 10, 8]} />
        <meshPhysicalMaterial color="#D4A23A" metalness={0.94} roughness={0.18} />
      </mesh>

      {/* Expanding Tribute Ripple Ring */}
      <mesh
        ref={burstRingRef}
        position={[0, 0.165, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <ringGeometry args={[0.85, 1.05, 48]} />
        <meshBasicMaterial color="#E5B952" transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Ceremonial 24K Gold Lantern Pillars */}
      {LANTERN_PILLARS.map(([lx, lz], idx) => (
        <group key={`pillar-${idx}`} position={[lx, 0.14, lz]}>
          <mesh position={[0, 0.27, 0]} castShadow>
            <cylinderGeometry args={[0.032, 0.048, 0.54, 8]} />
            <meshPhysicalMaterial color="#C79738" metalness={0.93} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.6, 0]}>
            <octahedronGeometry args={[0.065, 0]} />
            <meshStandardMaterial
              color="#FFE8A3"
              emissive="#D99B26"
              emissiveIntensity={2.1}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* 12 Sculpted Porcelain & Champagne-Gold Heritage Trees */}
      {HERITAGE_TREES.map((tree, idx) => (
        <HeritageTree key={`tree-${idx}`} position={tree.pos} scale={tree.scale} />
      ))}

      {/* Central Đài Tưởng Niệm Thành Cổ Quảng Trị */}
      <group position={[0, 0.14, 0]}>
        {/* 3 Stepped Octagonal Porcelain & Gold Tiers */}
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.48, 1.56, 0.16, 8]} />
          <meshStandardMaterial color="#FCFBF7" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.165, 0]} rotation={[Math.PI / 2, 0, Math.PI / 8]}>
          <torusGeometry args={[1.49, 0.025, 10, 8]} />
          <meshPhysicalMaterial color="#D4A23A" metalness={0.95} roughness={0.16} />
        </mesh>

        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.14, 1.2, 0.16, 8]} />
          <meshStandardMaterial color="#EFE8D8" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.325, 0]} rotation={[Math.PI / 2, 0, Math.PI / 8]}>
          <torusGeometry args={[1.15, 0.024, 10, 8]} />
          <meshPhysicalMaterial color="#D4A23A" metalness={0.95} roughness={0.16} />
        </mesh>

        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.78, 0.84, 0.16, 8]} />
          <meshStandardMaterial color="#FCFBF7" roughness={0.38} />
        </mesh>

        {/* 4 Directional Stepped Stairways Facing the Gates */}
        {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((sRot, si) => (
          <group key={`stair-${si}`} rotation={[0, sRot, 0]}>
            <mesh position={[0, 0.06, 1.56]}>
              <boxGeometry args={[0.56, 0.12, 0.26]} />
              <meshStandardMaterial color="#F2ECE0" roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.18, 1.26]}>
              <boxGeometry args={[0.52, 0.12, 0.26]} />
              <meshStandardMaterial color="#F2ECE0" roughness={0.48} />
            </mesh>
          </group>
        ))}

        {/* Gentle Pearl-Ivory Memorial Dome */}
        <mesh position={[0, 0.46, 0]} castShadow>
          <sphereGeometry args={[0.68, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48]} />
          <meshPhysicalMaterial
            color="#FCF9F0"
            roughness={0.28}
            metalness={0.08}
            clearcoat={0.5}
          />
        </mesh>

        {/* 8 Slender 24K Gold Perimeter Pillars + Open Octagonal Halo Crown */}
        {MONUMENT_PILLARS.map(([px, pz], pi) => (
          <mesh key={`mon-col-${pi}`} position={[px, 0.72, pz]}>
            <cylinderGeometry args={[0.028, 0.036, 0.74, 8]} />
            <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.4} />
          </mesh>
        ))}
        <mesh position={[0, 1.08, 0]} rotation={[Math.PI / 2, 0, Math.PI / 8]}>
          <torusGeometry args={[0.88, 0.034, 12, 8]} />
          <meshPhysicalMaterial color="#E5BF60" metalness={0.96} roughness={0.14} envMapIntensity={2.5} />
        </mesh>

        {/* Tall Central 24K Gold Đài Tâm Nhang Spire */}
        <mesh position={[0, 1.32, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.22, 1.12, 8]} />
          <meshPhysicalMaterial color="#D4A23A" metalness={0.96} roughness={0.14} envMapIntensity={2.5} />
        </mesh>
        <mesh position={[0, 1.88, 0]}>
          <torusGeometry args={[0.16, 0.022, 10, 16]} />
          <meshPhysicalMaterial color="#ECCB69" metalness={0.98} roughness={0.12} />
        </mesh>

        {/* Pulsing Sacred Golden Flame */}
        <mesh ref={spireGlowRef} position={[0, 2.02, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial
            color="#FFF0BC"
            emissive="#E5A93B"
            emissiveIntensity={2.5}
            toneMapped={false}
          />
        </mesh>
        <pointLight
          ref={spireLightRef}
          position={[0, 2.15, 0]}
          intensity={2.6}
          color="#FFE18A"
          distance={10}
        />
      </group>

      {/* 112 Ascending Golden Hoa Đăng Lanterns */}
      <instancedMesh ref={skyLanternsRef} args={[undefined, undefined, SKY_LANTERN_COUNT]}>
        <octahedronGeometry args={[0.04, 0]} />
        <meshStandardMaterial
          color="#FFE9A8"
          emissive="#DF9F28"
          emissiveIntensity={2.0}
          toneMapped={false}
        />
      </instancedMesh>

      {/* 24 Floating Golden Lotus Lights on the Front Moat */}
      <instancedMesh ref={moatLotusRef} args={[undefined, undefined, MOAT_LOTUS_COUNT]}>
        <octahedronGeometry args={[0.075, 0]} />
        <meshStandardMaterial
          color="#FFF2C2"
          emissive="#E5A93B"
          emissiveIntensity={1.9}
          toneMapped={false}
        />
      </instancedMesh>

      <Sparkles
        count={42}
        scale={[10, 4.5, 10]}
        position={[0, 2.2, 0]}
        size={2.1}
        speed={0.22}
        opacity={0.45}
        color="#D4A23A"
      />
    </group>
  );
}

interface QuangTriCitadelSceneProps {
  onLookOffsetChange?: (isOffset: boolean) => void;
}

export function QuangTriCitadelScene({ onLookOffsetChange }: QuangTriCitadelSceneProps) {
  const containerRef = useRef<ComponentRef<'div'>>(null);
  const dragActiveRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const isBurstActiveRef = useRef(false);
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
      { rootMargin: '180px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handlePointerDown = (ev: ReactPointerEvent) => {
    ev.stopPropagation();
    dragActiveRef.current = true;
    lastPointerRef.current = { x: ev.clientX, y: ev.clientY };
    try {
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } catch {
      // Ignore pointer capture errors on synthetic events
    }
  };

  const handlePointerMove = (ev: ReactPointerEvent) => {
    if (!dragActiveRef.current) return;
    ev.stopPropagation();
    const dx = ev.clientX - lastPointerRef.current.x;
    const dy = ev.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: ev.clientX, y: ev.clientY };

    spatialStore.addCitadelLookDelta(-dx * 0.005, -dy * 0.0038);
    if (onLookOffsetChange) {
      const hasOffset =
        Math.abs(spatialStore.citadelLookYaw) > 0.03 ||
        Math.abs(spatialStore.citadelLookPitch) > 0.03;
      onLookOffsetChange(hasOffset);
    }
  };

  const handlePointerEnd = (ev: ReactPointerEvent) => {
    dragActiveRef.current = false;
    try {
      ev.currentTarget.releasePointerCapture(ev.pointerId);
    } catch {
      // Ignore pointer release errors
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className="h-full w-full cursor-grab overflow-hidden rounded-3xl border border-[#E6DFCE] bg-[#FAF7F0] shadow-[0_28px_72px_-24px_hsl(38_26%_38%_/_0.18)] touch-pan-y active:cursor-grabbing"
    >
      <Canvas
        frameloop={isVisible ? 'always' : 'never'}
        dpr={[1, 1.5]}
        shadows
        camera={{ position: [0, 7.2, 12.6], fov: 44, near: 0.1, far: 60 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#FAF7F0']} />
        <fog attach="fog" args={['#FAF7F0', 14, 36]} />

        <ambientLight intensity={0.95} color="#FFFDF8" />
        <directionalLight position={[8, 12, 9]} intensity={1.95} color="#FFFDF7" castShadow />
        <directionalLight position={[-7, 6, -6]} intensity={0.9} color="#F2D489" />

        <Environment resolution={128}>
          <Lightformer form="rect" intensity={2.9} position={[0, 7, -3]} scale={[14, 5, 1]} color="#FFFDF8" />
          <Lightformer form="ring" intensity={2.1} position={[6, 4, 6]} scale={[5, 5, 1]} color="#F4D37B" />
          <Lightformer form="rect" intensity={1.6} position={[-6, 3, 2]} scale={[10, 4, 1]} color="#FFFFFF" />
        </Environment>

        <CitadelSanctuaryWorld isBurstActiveRef={isBurstActiveRef} />
      </Canvas>
    </div>
  );
}
