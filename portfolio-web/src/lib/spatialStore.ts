export type AiSentinelMode = 'perceive' | 'scan' | 'explode';
export type AiFocusZone = 'photo' | 'story';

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
  aiFocusZone: AiFocusZone = 'photo';
  activeProjectIndex = 0;
  activePhotoIndex = 0;
  activeRagStage = -1;
  photoSwitchTimestamp = 0;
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

  setAiFocusZone(zone: AiFocusZone) {
    if (this.aiFocusZone === zone) return;
    this.aiFocusZone = zone;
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
    const safeIdx = Math.max(0, Math.min(3, index));
    this.activePhotoIndex = safeIdx;
    this.photoSwitchTimestamp = performance.now();
    this.aiFocusZone = 'photo';
    this.emit();
  }

  setActiveRagStage(stage: number) {
    const safeStage = Math.max(-1, Math.min(3, stage));
    this.activeRagStage = safeStage;
    this.ragSurgeTimestamp = performance.now();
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
