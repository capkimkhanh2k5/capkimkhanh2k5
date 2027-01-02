import { Component, ReactNode, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor, Sparkles } from '@react-three/drei';
import { spatialStore } from '../lib/spatialStore';
import { AiCompanionRobot } from './AiCompanionRobot';
import { NeuralGyroscopeCore } from './NeuralGyroscopeCore';
import { SpatialProjectMonolith } from './SpatialProjectMonolith';

interface ErrorBoundaryState {
  hasError: boolean;
}

class StudioErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 bg-[radial-gradient(circle_at_72%_32%,hsl(44_76%_88%_/_0.5),transparent_55%)] bg-[#FCFBF7]"
        />
      );
    }
    return this.props.children;
  }
}

export function StudioSceneCanvas() {
  const [dpr, setDpr] = useState(1.5);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    spatialStore.reducedMotion = mediaQuery.matches;

    const handleMotionChange = (ev: MediaQueryListEvent) => {
      spatialStore.reducedMotion = ev.matches;
    };
    mediaQuery.addEventListener('change', handleMotionChange);

    let lastX = 0;
    let lastY = 0;

    const handlePointerDown = (ev: PointerEvent) => {
      const target = ev.target as Element | null;
      if (target && target.closest('a, button, input, textarea, select, label')) {
        return;
      }
      spatialStore.isDragging = true;
      document.body.classList.add('select-none');
      lastX = ev.clientX;
      lastY = ev.clientY;
    };

    const handlePointerMove = (ev: PointerEvent) => {
      spatialStore.pointerNDC.x = (ev.clientX / window.innerWidth) * 2 - 1;
      spatialStore.pointerNDC.y = -((ev.clientY / window.innerHeight) * 2 - 1);

      if (spatialStore.isDragging) {
        const dx = ev.clientX - lastX;
        const dy = ev.clientY - lastY;
        lastX = ev.clientX;
        lastY = ev.clientY;

        spatialStore.dragVelocity.y = dx * 0.0045;
        spatialStore.dragVelocity.x = dy * 0.0032;
        spatialStore.dragRotation.y += spatialStore.dragVelocity.y;
        spatialStore.dragRotation.x = Math.max(
          -0.9,
          Math.min(0.9, spatialStore.dragRotation.x + spatialStore.dragVelocity.x)
        );
      }
    };

    const handlePointerUp = () => {
      spatialStore.isDragging = false;
      document.body.classList.remove('select-none');
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });

    return () => {
      document.body.classList.remove('select-none');
      mediaQuery.removeEventListener('change', handleMotionChange);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  return (
    <StudioErrorBoundary>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[#FCFBF7]"
      >
        <Canvas
          shadows
          dpr={dpr}
          camera={{ position: [0, 0, 8.8], fov: 42, near: 0.1, far: 50 }}
          gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
        >
          <color attach="background" args={['#FCFBF7']} />
          <fog attach="fog" args={['#FCFBF7', 12, 26]} />

          <ambientLight intensity={0.85} color="#FFF9EB" />
          <directionalLight
            position={[6, 8, 6]}
            intensity={1.9}
            color="#FFFDF7"
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight position={[-6, -2, 4]} intensity={0.95} color="#F2D078" />
          <pointLight position={[2.5, 2.2, 3.8]} intensity={1.4} color="#FFE49C" />

          {/* Studio Lightformers give 24K metallic gold rich warm specular reflections */}
          <Environment resolution={256}>
            <group rotation={[-Math.PI / 3, 0, 0]}>
              <Lightformer
                form="rect"
                intensity={3.4}
                position={[0, 5, -2]}
                scale={[12, 5, 1]}
                color="#FFFDF8"
              />
              <Lightformer
                form="ring"
                intensity={2.4}
                position={[4, 2, 4]}
                scale={[4, 4, 1]}
                color="#F4D37B"
              />
              <Lightformer
                form="rect"
                intensity={1.8}
                position={[-6, 1, 2]}
                scale={[8, 3, 1]}
                color="#FFFFFF"
              />
              <Lightformer
                form="rect"
                intensity={1.5}
                position={[0, -5, 2]}
                scale={[10, 4, 1]}
                color="#E4C16B"
              />
            </group>
          </Environment>

          <PerformanceMonitor
            onDecline={() => setDpr(1)}
            onIncline={() => setDpr(1.65)}
          />

          <NeuralGyroscopeCore />
          <AiCompanionRobot />
          <SpatialProjectMonolith />

          <Sparkles
            count={48}
            scale={[12, 8, 6]}
            size={2.2}
            speed={0.28}
            opacity={0.48}
            color="#C79738"
          />
        </Canvas>
      </div>
    </StudioErrorBoundary>
  );
}
