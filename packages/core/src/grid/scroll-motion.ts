export class GridScrollSuperseded extends Error {
  constructor() {
    super('superseded');
  }
}

export interface GridScrollMotionOptions {
  readonly scrollBehavior?: 'smooth' | 'instant';
  readonly smoothScrollDuration?: number;
  readonly respectReducedMotion?: boolean;
  readonly reducedMotion?: boolean;
  /** Skip-ahead window as a multiple of the viewport (documented). */
  readonly skipAheadViewports?: number;
}

/** Frame-by-frame scroll animator: one in-flight scroll, user input cancels, new requests supersede. */
export class GridScrollAnimator {
  private active?: {
    from: number;
    to: number;
    elapsed: number;
    duration: number;
    reject: (e: unknown) => void;
    resolve: () => void;
  };
  position = 0;
  constructor(
    private readonly opts: GridScrollMotionOptions = {},
    private readonly viewport = 600,
  ) {}
  isInstant(): boolean {
    return (
      this.opts.scrollBehavior === 'instant' ||
      (this.opts.respectReducedMotion !== false && !!this.opts.reducedMotion)
    );
  }
  scrollTo(to: number): Promise<void> {
    this.active?.reject(new GridScrollSuperseded());
    this.active = undefined;
    if (this.isInstant()) {
      this.position = to;
      return Promise.resolve();
    }
    const skip = (this.opts.skipAheadViewports ?? 3) * this.viewport;
    const from =
      Math.abs(to - this.position) > skip
        ? to - Math.sign(to - this.position) * skip
        : this.position;
    this.position = from;
    return new Promise((resolve, reject) => {
      this.active = {
        from,
        to,
        elapsed: 0,
        duration: this.opts.smoothScrollDuration ?? 300,
        resolve,
        reject,
      };
    });
  }
  /** Advance by dt ms with an ease-out curve. */
  frame(dt: number): void {
    const a = this.active;
    if (!a) return;
    a.elapsed += dt;
    const t = Math.min(1, a.elapsed / a.duration);
    this.position = a.from + (a.to - a.from) * (1 - (1 - t) * (1 - t));
    if (t >= 1) {
      this.active = undefined;
      a.resolve();
    }
  }
  /** User wheel/touch input during a smooth scroll cancels it. */
  cancelScroll(): void {
    const a = this.active;
    this.active = undefined;
    a?.resolve();
  }
  get inFlight(): boolean {
    return !!this.active;
  }
}
