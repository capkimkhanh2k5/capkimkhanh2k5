type StateListener = () => void;

class SpatialStore {
  scrollProgress = 0;
  pointerNDC = { x: 0, y: 0 };
  dragRotation = { x: 0.08, y: -0.25 };
  dragVelocity = { x: 0, y: 0 };
  isDragging = false;
  isDeconstructed = false;
  activeProjectIndex = 0;
  activePhotoIndex = 0;
  citadelViewIndex = 0;
  ragPulseTimestamp = 0;
  robotWaveTimestamp = 0;
  ragSurgeTimestamp = 0;
  reducedMotion = false;

  private listeners = new Set<StateListener>();

  setScrollProgress(progress: number) {
    this.scrollProgress = Math.min(1, Math.max(0, progress));
  }

  toggleDeconstruct() {
    this.isDeconstructed = !this.isDeconstructed;
    this.robotWaveTimestamp = performance.now();
    this.emit();
  }

  triggerRobotWave() {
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
    this.activeProjectIndex = index;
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
