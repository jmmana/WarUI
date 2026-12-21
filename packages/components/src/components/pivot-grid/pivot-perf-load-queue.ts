/** Runs async loads with a cap on concurrency; viewport branches start first. */
export class LoadQueue<T> {
  private active = 0;
  private readonly waiting: {
    key: string;
    priority: number;
    run: (signal: AbortSignal) => Promise<T>;
    ok: (v: T) => void;
    fail: (e: unknown) => void;
    cancelled?: boolean;
  }[] = [];
  private readonly controllers = new Map<string, AbortController>();
  peak = 0;
  constructor(public max = 4) {}

  load(
    key: string,
    run: (signal: AbortSignal) => Promise<T>,
    priority = 0,
  ): Promise<T | undefined> {
    return new Promise((ok, fail) => {
      this.waiting.push({ key, priority, run, ok: ok, fail });
      this.waiting.sort((a, b) => b.priority - a.priority);
      this.pump();
    });
  }

  private pump(): void {
    while (this.active < this.max && this.waiting.length) {
      const job = this.waiting.shift();
      if (!job) return;
      const ac = new AbortController();
      this.controllers.set(job.key, ac);
      this.active++;
      this.peak = Math.max(this.peak, this.active);
      job
        .run(ac.signal)
        .then(
          (v) => (ac.signal.aborted ? job.ok(undefined as T) : job.ok(v)),
          (e) => (ac.signal.aborted ? job.ok(undefined as T) : job.fail(e)),
        )
        .finally(() => {
          this.active--;
          this.controllers.delete(job.key);
          this.pump();
        });
    }
  }

  cancel(key: string): boolean {
    const i = this.waiting.findIndex((w) => w.key === key);
    if (i >= 0) {
      const [w] = this.waiting.splice(i, 1);
      w?.ok(undefined as T);
      return true;
    }
    const c = this.controllers.get(key);
    if (c) {
      c.abort();
      return true;
    }
    return false;
  }

  get running(): number {
    return this.active;
  }
}
