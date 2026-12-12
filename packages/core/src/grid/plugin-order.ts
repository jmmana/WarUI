export interface PluginSpec {
  readonly id: string;
  readonly version?: string;
  readonly requires?: readonly (
    | string
    | {
        readonly id: string;
        readonly optional?: boolean;
        readonly version?: string;
      }
  )[];
  readonly before?: readonly string[];
  readonly after?: readonly string[];
  readonly optionsSchema?: Readonly<
    Record<string, 'string' | 'number' | 'boolean' | 'object' | 'array'>
  >;
  readonly init?: (options: Record<string, unknown>) => void;
  readonly dispose?: () => void;
}

export type PluginOrderError =
  | {
      readonly code: 'missing';
      readonly plugin: string;
      readonly missing: string;
    }
  | { readonly code: 'cycle'; readonly plugins: readonly string[] }
  | {
      readonly code: 'version';
      readonly plugin: string;
      readonly dependency: string;
      readonly wanted: string;
      readonly found: string;
    }
  | {
      readonly code: 'options';
      readonly plugin: string;
      readonly option: string;
      readonly message: string;
    };

export interface PluginManager {
  /** Resolves order and options, then runs init in order. */
  load(
    options?: Readonly<Record<string, Record<string, unknown>>>,
  ):
    | { ok: true; order: readonly string[] }
    | { ok: false; errors: readonly PluginOrderError[] };
  /** Disposes in the reverse of the init order. */
  dispose(): readonly string[];
  /** Re-validates options at runtime. */
  updateOptions(
    id: string,
    options: Record<string, unknown>,
  ): PluginOrderError[];
}

const major = (v: string) => v.replace(/^[^\d]*/u, '').split('.')[0];

export function createPluginManager(
  plugins: readonly PluginSpec[],
  onPluginDependencyError?: (errors: readonly PluginOrderError[]) => void,
): PluginManager {
  const byId = new Map(plugins.map((p) => [p.id, p]));
  let order: string[] = [];
  const validate = (
    p: PluginSpec,
    opts: Record<string, unknown>,
  ): PluginOrderError[] =>
    Object.entries(p.optionsSchema ?? {}).flatMap(([name, type]) => {
      const v = opts[name];
      if (v === undefined) return [];
      const actual = Array.isArray(v) ? 'array' : typeof v;
      return actual === type
        ? []
        : [
            {
              code: 'options' as const,
              plugin: p.id,
              option: name,
              message: `expected ${type}, got ${actual}`,
            },
          ];
    });
  return {
    load(options = {}) {
      const errors: PluginOrderError[] = [];
      const edges = new Map<string, Set<string>>(
        plugins.map((p) => [p.id, new Set<string>()]),
      );
      for (const p of plugins) {
        for (const dep of p.requires ?? []) {
          const d = typeof dep === 'string' ? { id: dep } : dep;
          const target = byId.get(d.id);
          if (!target) {
            if (!('optional' in d && d.optional))
              errors.push({ code: 'missing', plugin: p.id, missing: d.id });
            continue;
          }
          const wanted = 'version' in d ? d.version : undefined;
          if (wanted && major(wanted) !== major(target.version ?? '0'))
            errors.push({
              code: 'version',
              plugin: p.id,
              dependency: d.id,
              wanted,
              found: target.version ?? '0',
            });
          edges.get(p.id)!.add(d.id);
        }
        for (const b of p.before ?? [])
          if (byId.has(b)) edges.get(b)!.add(p.id);
        for (const a of p.after ?? []) if (byId.has(a)) edges.get(p.id)!.add(a);
        errors.push(...validate(p, options[p.id] ?? {}));
      }
      const sorted: string[] = [];
      const state = new Map<string, 1 | 2>();
      const stack: string[] = [];
      const visit = (id: string): boolean => {
        if (state.get(id) === 2) return true;
        if (state.get(id) === 1) {
          errors.push({
            code: 'cycle',
            plugins: [...stack.slice(stack.indexOf(id)), id],
          });
          return false;
        }
        state.set(id, 1);
        stack.push(id);
        for (const d of [...edges.get(id)!].sort()) if (!visit(d)) return false;
        stack.pop();
        state.set(id, 2);
        sorted.push(id);
        return true;
      };
      for (const p of plugins) if (!visit(p.id)) break;
      if (errors.length) {
        onPluginDependencyError?.(errors);
        return { ok: false, errors };
      }
      order = sorted;
      for (const id of order) byId.get(id)!.init?.(options[id] ?? {});
      return { ok: true, order };
    },
    dispose() {
      const reverse = [...order].reverse();
      for (const id of reverse) byId.get(id)!.dispose?.();
      order = [];
      return reverse;
    },
    updateOptions: (id, opts) => validate(byId.get(id)!, opts),
  };
}
