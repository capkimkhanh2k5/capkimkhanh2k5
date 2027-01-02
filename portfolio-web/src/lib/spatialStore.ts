type StateListener = () => void;

class SpatialStore {
  scrollProgress = 0;
  stageWeights = {
    hero: 1,
    lens: 0,
    lattice: 0,
    projects: 0,
  };
  pointerNDC = { x: 0, y: 0 };
  dragRotation = { x: 0.08, y: -0.25 };
  dragVelocity = { x: 0, y: 0 };
  isDragging = false;
  isDeconstructed = false;
  activeProjectIndex = 0;
  activePhotoIndex = 0;
  activeVectorCluster = 0;
  photoSwitchTimestamp = 0;
  ragPulseTimestamp = 0;
  ragSurgeTimestamp = 0;
  reducedMotion = false;

  private listeners = new Set<StateListener>();

  setScrollProgress(progress: number) {
    this.scrollProgress = Math.min(1, Math.max(0, progress));
  }

  setStageWeights(hero: number, lens: number, lattice: number, projects: number) {
    this.stageWeights.hero = Math.min(1, Math.max(0, hero));
    this.stageWeights.lens = Math.min(1, Math.max(0, lens));
    this.stageWeights.lattice = Math.min(1, Math.max(0, lattice));
    this.stageWeights.projects = Math.min(1, Math.max(0, projects));
  }

  toggleDeconstruct() {
    this.isDeconstructed = !this.isDeconstructed;
    this.ragPulseTimestamp = performance.now();
    this.emit();
  }

  triggerOpticalScan(photoIdx: number) {
    const safeIdx = Math.max(0, Math.min(3, photoIdx));
    const now = performance.now();
    this.activePhotoIndex = safeIdx;
    this.photoSwitchTimestamp = now;
    this.ragPulseTimestamp = now;
    this.emit();
  }

  triggerVectorRetrieval(clusterIdx: number) {
    const safeIdx = Math.max(0, Math.min(2, clusterIdx));
    const now = performance.now();
    this.activeVectorCluster = safeIdx;
    this.ragSurgeTimestamp = now;
    this.ragPulseTimestamp = now;
    this.emit();
  }

  triggerRagSurge() {
    const now = performance.now();
    this.ragSurgeTimestamp = now;
    this.ragPulseTimestamp = now;
    this.emit();
  }

  setActiveProjectIndex(index: number) {
    const safeIdx = Math.max(0, Math.min(2, index));
    this.activeProjectIndex = safeIdx;
    this.activeVectorCluster = safeIdx;
    this.ragSurgeTimestamp = performance.now();
    this.ragPulseTimestamp = performance.now();
    this.emit();
  }

  setActivePhotoIndex(index: number) {
    this.triggerOpticalScan(index);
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
