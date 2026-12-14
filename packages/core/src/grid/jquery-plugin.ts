export interface GridJqueryInstance {
  rows: unknown[];
  readonly handlers: Set<string>;
  readonly events: { type: string; detail: unknown }[];
}

/** jQuery-style plugin registry: per-element instances, namespaced handlers, clean re-init. */
export class GridJqueryPlugin<E extends object> {
  private readonly instances = new WeakMap<E, GridJqueryInstance>();
  warGrid(el: E, options: { rows: unknown[] }): GridJqueryInstance {
    const existing = this.instances.get(el);
    if (existing) return existing;
    const inst: GridJqueryInstance = {
      rows: [...options.rows],
      handlers: new Set(['click.wargrid', 'keydown.wargrid']),
      events: [],
    };
    this.instances.set(el, inst);
    return inst;
  }
  updateOptions(el: E, options: { rows: unknown[] }): void {
    const inst = this.instances.get(el);
    if (!inst) return;
    inst.rows = [...options.rows];
    inst.events.push({
      type: 'wargrid:change',
      detail: { count: inst.rows.length },
    });
  }
  destroy(el: E): void {
    const inst = this.instances.get(el);
    if (!inst) return;
    inst.handlers.clear();
    this.instances.delete(el);
  }
  has(el: E): boolean {
    return this.instances.has(el);
  }
}
