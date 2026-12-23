import { serializeColor } from './color.js';
import { type Host, rec, type Full, type ThemeTokens, str, priv } from './war-color-picker-theme-internals.js';
import { PALETTE, varName, DENSITY, scopeTokens } from './war-color-picker-theme-tokens.js';

export /* ---- colour scheme (COLO-A10-F02) ---- */
const schemes = new WeakMap<object, string>();

const queries = new WeakSet<object>();

export function resolveScheme(host: Host): string | undefined {
  const r = rec(host);
  const mode = r.colorScheme;
  if (mode === 'light' || mode === 'dark') return mode;
  if (mode !== 'auto') return undefined;
  if (typeof r.simulateOsDark === 'boolean')
    return r.simulateOsDark ? 'dark' : 'light';
  const mq = host.ownerDocument.defaultView?.matchMedia?.(
    '(prefers-color-scheme: dark)',
  );
  if (mq && !queries.has(host)) {
    queries.add(host);
    mq.addEventListener?.('change', () =>
      (host as unknown as { requestUpdate(): void }).requestUpdate(),
    );
  }
  return mq?.matches ? 'dark' : 'light';
}

const lum = (c: Full): number => {
  const hex = serializeColor({ ...c, a: 1 }, 'hex');
  const [r, g, b] = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
  );
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};


/** Every token the picker derives from its theme props, as custom-property names. */
export function computeVars(host: Host): ThemeTokens {
  const r = rec(host);
  const out: ThemeTokens = {};
  const scheme = resolveScheme(host);
  if (scheme) {
    for (const [k, v] of Object.entries(PALETTE[scheme]!)) out[varName(k)] = v;
    out['--war-color-surface'] = PALETTE[scheme]!.surface!;
    out['--war-color-on-surface'] = PALETTE[scheme]!.text!;
    out['--war-color-border'] = PALETTE[scheme]!.border!;
  }
  const density = DENSITY[str(r.densityVariant, '')];
  if (density) {
    out['--war-cp-density-scale'] = String(density);
    out['--war-cp-gap'] = `${Math.round(12 * density)}px`;
    out['--war-cp-thumb-size'] = `${Math.round(12 * density)}px`;
    out['--war-cp-track-thickness'] = `${Math.round(24 * density)}px`;
  }
  if (r.contrastPreset === 'high') {
    out['--war-cp-outline-width'] = '3px';
    out['--war-cp-focus-ring-width'] = '3px';
    out['--war-cp-thumb-border-width'] = '3px';
    out['--war-cp-border-width'] = '2px';
  }
  for (const [k, v] of Object.entries(scopeTokens(host))) out[varName(k)] = v;
  for (const [k, v] of Object.entries(
    (r.tokens as ThemeTokens | undefined) ?? {},
  ))
    out[varName(k)] = v;
  const c = priv(host).color;
  if (r.handleFill === 'color')
    out['--war-cp-handle-fill'] = serializeColor({ ...c, a: 1 }, 'hex');
  if (r.handleContrast === 'adaptive')
    out['--war-cp-handle-border-color'] = lum(c) > 0.45 ? '#000000' : '#ffffff';
  if (r.thumbFill === 'value') {
    out['--war-cp-hue-thumb-fill'] = serializeColor(
      { h: c.h, s: 100, v: 100, a: 1 },
      'hex',
    );
    out['--war-cp-alpha-thumb-fill'] = serializeColor({ ...c, a: 1 }, 'hex');
  }
  const stops = r.hueTrackStops;
  if (Array.isArray(stops) && stops.length > 1)
    out['--war-cp-hue-gradient'] =
      `linear-gradient(to right, ${(stops as string[]).join(', ')})`;
  if (r.checkerboard === false) out['--war-cp-checker-size'] = '0px';
  return out;
}

export const applied = new WeakMap<object, Set<string>>();

export function applyVars(host: Host, vars: ThemeTokens): void {
  const prev = applied.get(host) ?? new Set<string>();
  for (const name of prev) if (!(name in vars)) host.style.removeProperty(name);
  for (const [name, value] of Object.entries(vars))
    if (host.style.getPropertyValue(name) !== value)
      host.style.setProperty(name, value);
  applied.set(host, new Set(Object.keys(vars)));
}
