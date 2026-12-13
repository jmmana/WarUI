/** Tracks active core instances so double-invoked effects leave exactly one. */
export class GridInstanceTracker {
  private active = new Set<symbol>();
  readonly warnings: string[] = [];
  created = 0;

  create(): symbol {
    const id = Symbol('grid');
    this.active.add(id);
    this.created += 1;
    return id;
  }

  destroy(id: symbol): void {
    if (!this.active.delete(id)) this.warnings.push('destroy called twice');
  }

  getActiveInstanceCount(): number {
    return this.active.size;
  }
}

/** One mount effect with an idempotent cleanup that fully reverses setup. */
export function gridMountEffect(
  tracker: GridInstanceTracker,
  bus: Set<() => void>,
  onEvent: () => void,
): () => void {
  const id = tracker.create();
  bus.add(onEvent);
  let cleaned = false;
  return () => {
    if (cleaned) return;
    cleaned = true;
    bus.delete(onEvent);
    tracker.destroy(id);
  };
}

/** React StrictMode: mount, cleanup, mount again. */
export function gridSimulateStrictMode(mount: () => () => void): () => void {
  const first = mount();
  first();
  return mount();
}
