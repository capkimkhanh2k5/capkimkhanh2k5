type StateListener = () => void;

class SpatialStore {
  heroVisibility = 1;
  pointerNDC = { x: 0, y: 0 };
  dragRotation = { x: 0.08, y: -0.25 };
  dragVelocity = { x: 0, y: 0 };
  isDragging = false;
  isDeconstructed = false;
  activePhotoIndex = 0;
  activeProjectIndex = 0;
  reducedMotion = false;

  private listeners = new Set<StateListener>();

  setHeroVisibility(visibility: number) {
    this.heroVisibility = Math.min(1, Math.max(0, visibility));
  }

  toggleDeconstruct() {
    this.isDeconstructed = !this.isDeconstructed;
    this.emit();
  }

  setActivePhotoIndex(index: number) {
    const safeIdx = Math.max(0, Math.min(3, index));
    if (this.activePhotoIndex === safeIdx) return;
    this.activePhotoIndex = safeIdx;
    this.emit();
  }

  setActiveProjectIndex(index: number) {
    const safeIdx = Math.max(0, Math.min(2, index));
    if (this.activeProjectIndex === safeIdx) return;
    this.activeProjectIndex = safeIdx;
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
