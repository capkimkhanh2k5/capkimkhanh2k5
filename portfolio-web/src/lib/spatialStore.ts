export type AiSentinelMode = 'perceive' | 'scan' | 'explode';

type StateListener = () => void;

class SpatialStore {
  scrollProgress = 0;
  stageWeights = {
    hero: 1,
    sentinel: 0,
    projects: 0,
  };
  pointerNDC = { x: 0, y: 0 };
  dragRotation = { x: 0.08, y: -0.25 };
  dragVelocity = { x: 0, y: 0 };
  isDragging = false;
  isDeconstructed = false;
  aiMode: AiSentinelMode = 'perceive';
  activeProjectIndex = 0;
  activePhotoIndex = 0;
  citadelViewIndex = 0;
  citadelProgress = 0;
  citadelLookYaw = 0;
  citadelLookPitch = 0;
  citadelBurstTimestamp = 0;
  citadelGratitudeCount = 81;
  ragPulseTimestamp = 0;
  robotWaveTimestamp = 0;
  ragSurgeTimestamp = 0;
  reducedMotion = false;

  private listeners = new Set<StateListener>();

  setScrollProgress(progress: number) {
    this.scrollProgress = Math.min(1, Math.max(0, progress));
  }

  setStageWeights(hero: number, sentinel: number, projects: number) {
    this.stageWeights.hero = Math.min(1, Math.max(0, hero));
    this.stageWeights.sentinel = Math.min(1, Math.max(0, sentinel));
    this.stageWeights.projects = Math.min(1, Math.max(0, projects));
  }

  toggleDeconstruct() {
    this.isDeconstructed = !this.isDeconstructed;
    this.ragPulseTimestamp = performance.now();
    this.emit();
  }

  setAiMode(mode: AiSentinelMode) {
    this.aiMode = mode;
    if (mode === 'scan') {
      this.robotWaveTimestamp = performance.now();
      this.ragPulseTimestamp = performance.now();
    }
    this.emit();
  }

  triggerRobotWave() {
    this.aiMode = 'scan';
    this.robotWaveTimestamp = performance.now();
    this.ragPulseTimestamp = performance.now();
    this.emit();
  }

  triggerRagSurge() {
    const now = performance.now();
    this.ragSurgeTimestamp = now;
    this.ragPulseTimestamp = now;
    this.robotWaveTimestamp = now;
    this.emit();
  }

  setActiveProjectIndex(index: number) {
    const safeIdx = Math.max(0, Math.min(2, index));
    this.activeProjectIndex = safeIdx;
    this.ragSurgeTimestamp = performance.now();
    this.ragPulseTimestamp = performance.now();
    this.emit();
  }

  setActivePhotoIndex(index: number) {
    this.activePhotoIndex = index;
    this.emit();
  }

  setCitadelViewIndex(index: number) {
    this.citadelViewIndex = index;
    this.emit();
  }

  setCitadelProgress(p: number) {
    this.citadelProgress = Math.min(1, Math.max(0, p));
  }

  addCitadelLookDelta(dYaw: number, dPitch: number) {
    this.citadelLookYaw = Math.max(-1.15, Math.min(1.15, this.citadelLookYaw + dYaw));
    this.citadelLookPitch = Math.max(-0.32, Math.min(0.42, this.citadelLookPitch + dPitch));
  }

  resetCitadelLook() {
    this.citadelLookYaw = 0;
    this.citadelLookPitch = 0;
    this.emit();
  }

  triggerCitadelLanternBurst() {
    this.citadelBurstTimestamp = performance.now();
    this.citadelGratitudeCount += 9;
    this.emit();
  }

  subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((cb) => cb());
  }
}

export const spatialStore = new SpatialStore();
