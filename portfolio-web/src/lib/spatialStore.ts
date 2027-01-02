type StateListener = () => void;

class SpatialStore {
  scrollProgress = 0;
  pointerNDC = { x: 0, y: 0 };
  dragRotation = { x: 0.14, y: -0.32 };
  dragVelocity = { x: 0, y: 0 };
  isDragging = false;
  isDeconstructed = false;
  activeProjectIndex = 0;
  ragPulseTimestamp = 0;
  reducedMotion = false;

  private listeners = new Set<StateListener>();

  setScrollProgress(progress: number) {
    this.scrollProgress = Math.min(1, Math.max(0, progress));
  }

  toggleDeconstruct() {
    this.isDeconstructed = !this.isDeconstructed;
    this.ragPulseTimestamp = performance.now();
    this.emit();
  }

  setDeconstructed(next: boolean) {
    this.isDeconstructed = next;
    this.emit();
  }

  setActiveProjectIndex(index: number) {
    this.activeProjectIndex = index;
    this.ragPulseTimestamp = performance.now();
    this.emit();
  }

  triggerPulse() {
    this.ragPulseTimestamp = performance.now();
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
