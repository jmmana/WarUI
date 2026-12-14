/** Size units and min/max constraints (DOCK-A01-F08, #288). */
export interface SizeSpec {
  value: number;
  unit: 'fr' | 'px';
  minSize?: number;
  maxSize?: number;
  collapsed?: boolean;
}

export function parseSize(input: string | number): {
  value: number;
  unit: 'fr' | 'px';
} {
  if (typeof input === 'number') return { value: input, unit: 'fr' };
  const match = /^\s*(-?\d+(?:\.\d+)?)\s*(px|fr)?\s*$/.exec(input);
  if (!match) throw new Error(`Invalid size: ${input}`);
  return { value: Number(match[1]), unit: (match[2] ?? 'fr') as 'fr' | 'px' };
}

/**
 * Resolves child sizes (px) inside `available` pixels. px children are fixed,
 * fr children share the remainder; min/max are then enforced and any
 * surplus or deficit is redistributed among unclamped fr children.
 * Collapsed children take 0px.
 */
export function resolveSizes(specs: SizeSpec[], available: number): number[] {
  const out = specs.map((s) =>
    s.collapsed ? 0 : s.unit === 'px' ? s.value : 0,
  );
  const free = new Set<number>();
  specs.forEach((s, i) => {
    if (!s.collapsed && s.unit === 'fr' && s.value > 0) free.add(i);
  });
  for (let pass = 0; pass < specs.length + 1 && free.size > 0; pass++) {
    const fixed = out.reduce((sum, v, i) => sum + (free.has(i) ? 0 : v), 0);
    const remaining = Math.max(0, available - fixed);
    const frTotal = [...free].reduce(
      (s, i) => s + (specs[i] as SizeSpec).value,
      0,
    );
    let clamped = false;
    for (const i of [...free]) {
      const spec = specs[i] as SizeSpec;
      const raw = (remaining * spec.value) / frTotal;
      const bounded = Math.min(
        spec.maxSize ?? Infinity,
        Math.max(spec.minSize ?? 0, raw),
      );
      out[i] = bounded;
      if (bounded !== raw) {
        free.delete(i);
        clamped = true;
      }
    }
    if (!clamped) break;
  }
  return out.map((v, i) => {
    const spec = specs[i] as SizeSpec;
    return spec.collapsed
      ? 0
      : Math.min(spec.maxSize ?? Infinity, Math.max(spec.minSize ?? 0, v));
  });
}

export function collapse<T extends SizeSpec>(spec: T): T {
  return spec.collapsed ? spec : { ...spec, collapsed: true };
}

export function expand<T extends SizeSpec>(spec: T): T {
  if (!spec.collapsed) return spec;
  const { collapsed: _unused, ...rest } = spec;
  void _unused;
  return rest as T;
}
