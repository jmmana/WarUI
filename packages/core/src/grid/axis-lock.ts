/** Locks a trackpad gesture to its dominant axis until the gesture ends. */
export class GridAxisLock {
  private axis: 'x' | 'y' | undefined;
  constructor(
    private readonly enabled = true,
    private readonly axisLockThreshold = 1.5,
  ) {}
  /** Returns the delta to apply for one wheel event of the current gesture. */
  wheel(dx: number, dy: number): { dx: number; dy: number } {
    if (!this.enabled) return { dx, dy };
    if (!this.axis) {
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      if (ay >= ax * this.axisLockThreshold) this.axis = 'y';
      else if (ax >= ay * this.axisLockThreshold) this.axis = 'x';
      else return { dx, dy };
    }
    return this.axis === 'y' ? { dx: 0, dy } : { dx, dy: 0 };
  }
  endGesture(): void {
    this.axis = undefined;
  }
  get lockedAxis(): 'x' | 'y' | undefined {
    return this.axis;
  }
}
