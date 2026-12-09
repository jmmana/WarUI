/** Named presets (F22) and canonical serialization (F23), DOCK-A01, #288. */
import type { DockLayout } from './layout.js';
import { clone } from './tree.js';

export function createPresetStore(initial: Record<string, DockLayout> = {}) {
  const presets = new Map<string, DockLayout>(
    Object.entries(initial).map(([k, v]) => [k, clone(v)]),
  );
  let active: string | undefined;
  const listeners = new Set<(name: string | undefined) => void>();
  return {
    savePreset(name: string, layout: DockLayout): void {
      presets.set(name, clone(layout));
    },
    applyPreset(name: string): DockLayout {
      const p = presets.get(name);
      if (!p) throw new Error(`Unknown preset: ${name}`);
      active = name;
      listeners.forEach((fn) => fn(name));
      return clone(p);
    },
    deletePreset(name: string): boolean {
      const had = presets.delete(name);
      if (active === name) {
        active = undefined;
        listeners.forEach((fn) => fn(undefined));
      }
      return had;
    },
    listPresets: (): string[] => [...presets.keys()].sort(),
    get activePreset(): string | undefined {
      return active;
    },
    onChange(fn: (name: string | undefined) => void): () => void {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },
  };
}

export interface CanonicalOptions {
  sizePrecision?: number;
  omitDefaults?: boolean;
}

function canon(value: unknown, o: CanonicalOptions, key?: string): unknown {
  if (Array.isArray(value)) return value.map((v) => canon(v, o, key));
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(value).sort()) {
      const v = (value as Record<string, unknown>)[k];
      if (v === undefined) continue;
      if (
        o.omitDefaults &&
        ((k === 'collapsed' && v === false) || (k === 'hidden' && v === false))
      )
        continue;
      out[k] = canon(v, o, k);
    }
    return out;
  }
  if (
    typeof value === 'number' &&
    key === 'sizes' &&
    o.sizePrecision !== undefined
  ) {
    return Number(value.toFixed(o.sizePrecision));
  }
  return value;
}

export function stringifyLayout(
  layout: DockLayout,
  options: CanonicalOptions = {},
): string {
  const o = { sizePrecision: 4, ...options };
  return JSON.stringify(canon(layout, o));
}

/** FNV-1a 32-bit hash of the canonical form, as 8 hex chars. */
export function dockLayoutHash(
  layout: DockLayout,
  options: CanonicalOptions = {},
): string {
  const text = stringifyLayout(layout, options);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
