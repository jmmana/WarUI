/** Keymap, contexts, sequences, command palette, persistence (DIAG-A12 F19-F24). */
export interface DiagramKeyBinding {
  command: string;
  key: string;
  context?: string;
}
export const DIAGRAM_DEFAULT_KEYMAP: readonly DiagramKeyBinding[] = [
  { command: 'undo', key: 'Mod+z' },
  { command: 'redo', key: 'Mod+Shift+z' },
  { command: 'delete', key: 'Delete' },
  { command: 'selectAll', key: 'Mod+a' },
  { command: 'copy', key: 'Mod+c' },
  { command: 'paste', key: 'Mod+v' },
  { command: 'nudgeLeft', key: 'ArrowLeft' },
  { command: 'nudgeRight', key: 'ArrowRight' },
  { command: 'zoomIn', key: 'Mod+=' },
];
const RESERVED = ['Mod+t', 'Mod+w', 'Mod+n', 'Mod+r', 'F5'];

/** Normalize a keyboard event to `Mod+Shift+k` form (lowercase single letters). */
export function diagramKeyString(e: {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
}): string {
  const parts: string[] = [];
  if (e.ctrlKey || e.metaKey) parts.push('Mod');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey && e.key.length > 1) parts.push('Shift');
  if (e.shiftKey && e.key.length === 1 && (e.ctrlKey || e.metaKey))
    parts.push('Shift');
  parts.push(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  return parts.join('+');
}

export class DiagramKeymap {
  private bindings: DiagramKeyBinding[];
  private pending: string[] = [];
  private pendingAt = 0;
  constructor(
    defaults: readonly DiagramKeyBinding[] = DIAGRAM_DEFAULT_KEYMAP,
    private readonly timeoutMs = 1000,
    private readonly now: () => number = Date.now,
  ) {
    this.bindings = defaults.map((b) => ({ ...b }));
  }
  get all() {
    return this.bindings.map((b) => ({ ...b }));
  }
  /** F19 add or replace a binding. */
  bind(b: DiagramKeyBinding) {
    this.bindings = this.bindings.filter(
      (x) => !(x.command === b.command && x.context === b.context),
    );
    this.bindings.push({ ...b });
  }
  /** F20 conflicts with existing or reserved bindings. */
  conflicts(b: DiagramKeyBinding): { reserved: boolean; with: string[] } {
    return {
      reserved: RESERVED.includes(b.key),
      with: this.bindings
        .filter(
          (x) =>
            x.key === b.key &&
            x.command !== b.command &&
            (x.context ?? '*') === (b.context ?? '*'),
        )
        .map((x) => x.command),
    };
  }
  /** Rebind; refuses conflicts unless resolved by stealing. */
  rebind(
    command: string,
    key: string,
    opts: { steal?: boolean; context?: string } = {},
  ): { ok: boolean; reason?: string } {
    const b = { command, key, context: opts.context };
    const c = this.conflicts(b);
    if (c.reserved) return { ok: false, reason: 'reserved' };
    if (c.with.length && !opts.steal)
      return { ok: false, reason: `conflict:${c.with.join(',')}` };
    this.bindings = this.bindings.filter(
      (x) =>
        !(
          x.key === key &&
          (x.context ?? '*') === (opts.context ?? '*') &&
          x.command !== command
        ),
    );
    this.bind(b);
    return { ok: true };
  }
  /** F21 resolve a key in a context: context binding wins over global; F22 multi-step sequences ("g l"). */
  resolve(
    key: string,
    context = 'canvas',
  ): { command: string | null; pending: string[] } {
    const t = this.now();
    if (this.pending.length && t - this.pendingAt > this.timeoutMs)
      this.pending = [];
    const seq = [...this.pending, key].join(' ');
    const scoped = (k: string) =>
      this.bindings
        .filter((b) => b.key === k && b.context === context)
        .concat(this.bindings.filter((b) => b.key === k && !b.context));
    const hit = scoped(seq)[0];
    if (hit) {
      this.pending = [];
      return { command: hit.command, pending: [] };
    }
    const prefix = this.bindings.some(
      (b) =>
        b.key.startsWith(`${seq} `) && (!b.context || b.context === context),
    );
    if (prefix) {
      this.pending = [...this.pending, key];
      this.pendingAt = t;
      return { command: null, pending: [...this.pending] };
    }
    this.pending = [];
    return { command: null, pending: [] };
  }
  /** F23 searchable command list with binding and enabled state. */
  palette(
    commands: readonly { id: string; label: string; enabled?: boolean }[],
    query = '',
  ) {
    const q = query.trim().toLowerCase();
    return commands
      .filter(
        (c) =>
          !q ||
          c.label.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q),
      )
      .map((c) => ({
        id: c.id,
        label: c.label,
        enabled: c.enabled !== false,
        key: this.bindings.find((b) => b.command === c.id)?.key ?? '',
      }));
  }
  /** F24 only differences from the defaults are exported. */
  export(
    defaults: readonly DiagramKeyBinding[] = DIAGRAM_DEFAULT_KEYMAP,
  ): string {
    const same = (b: DiagramKeyBinding) =>
      defaults.some(
        (d) =>
          d.command === b.command && d.key === b.key && d.context === b.context,
      );
    return JSON.stringify(this.bindings.filter((b) => !same(b)));
  }
  import(json: string): number {
    try {
      const v: unknown = JSON.parse(json);
      if (!Array.isArray(v)) return 0;
      let n = 0;
      for (const b of v as DiagramKeyBinding[])
        if (b && typeof b.command === 'string' && typeof b.key === 'string') {
          this.bind(b);
          n++;
        }
      return n;
    } catch {
      return 0;
    }
  }
  save(
    storage: { setItem(k: string, v: string): void },
    key = 'warui-diagram-keymap',
  ) {
    storage.setItem(key, this.export());
  }
  load(
    storage: { getItem(k: string): string | null },
    key = 'warui-diagram-keymap',
  ) {
    const s = storage.getItem(key);
    return s ? this.import(s) : 0;
  }
}
