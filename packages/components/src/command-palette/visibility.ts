export type VisibilityPhase = 'closed' | 'opening' | 'open' | 'closing';

/**
 * Framework-free open/close transition state. Phases move closed -> opening ->
 * open and open -> closing -> closed. Requesting the opposite state while a
 * transition runs reverses it, taking as long as the progress already made.
 */
export class Visibility {
  private current: VisibilityPhase = 'closed';
  private timer?: ReturnType<typeof setTimeout>;
  private startedAt = 0;
  private waiters: Array<() => void> = [];

  constructor(
    private readonly duration: () => number,
    private readonly onChange: (phase: VisibilityPhase) => void = () => {},
  ) {}

  get phase(): VisibilityPhase {
    return this.current;
  }

  /** True when the target state is open (opening or open). */
  get isOpen(): boolean {
    return this.current === 'opening' || this.current === 'open';
  }

  /** Jumps to a settled state without animating. */
  reset(open: boolean): void {
    this.stop();
    this.current = open ? 'open' : 'closed';
    this.onChange(this.current);
    this.flush();
  }

  /** Moves toward the requested state. Resolves when the transition settles. */
  set(open: boolean): Promise<void> {
    if (open === this.isOpen) return this.settled();
    const total = Math.max(0, this.duration());
    const reversing = this.timer !== undefined;
    const now = Date.now();
    const wait = reversing ? Math.min(total, now - this.startedAt) : total;
    this.stop();
    if (wait <= 0) {
      this.current = open ? 'open' : 'closed';
      this.onChange(this.current);
      this.flush();
      return Promise.resolve();
    }
    this.current = open ? 'opening' : 'closing';
    this.startedAt = now;
    this.timer = setTimeout(() => this.finish(), wait);
    this.onChange(this.current);
    return this.settled();
  }

  /** Resolves immediately when settled, otherwise when the running transition ends. */
  settled(): Promise<void> {
    if (this.timer === undefined) return Promise.resolve();
    return new Promise((resolve) => this.waiters.push(resolve));
  }

  /** Completes a running transition immediately. */
  finish(): void {
    if (this.current === 'opening') this.current = 'open';
    else if (this.current === 'closing') this.current = 'closed';
    this.stop();
    this.onChange(this.current);
    this.flush();
  }

  private stop(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }

  private flush(): void {
    const waiters = this.waiters;
    this.waiters = [];
    for (const resolve of waiters) resolve();
  }
}