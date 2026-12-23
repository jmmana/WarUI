import type { SwatchesHost } from './features.js';
import { type WarColorPickerPalette, type Section, shown } from './war-color-picker-swatches-appearance.js';
import { type WarColorPickerSwatchInput, rec, type WarColorPickerSwatch, strOf, cssHex } from './war-color-picker-swatches-internals.js';
import { swatchList, select } from './war-color-picker-swatches-select.js';

/** Sections in order: the plain swatches, then each named palette (empty ones are hidden). */
export /** Flattens a shade scale into labelled entries and, for the matrix, a layout with gaps. */
function scaleCells(host: SwatchesHost, p: WarColorPickerPalette) {
  if (!p.scale) return undefined;
  const hues = Object.keys(p.scale);
  const shades = [
    ...new Set(hues.flatMap((h) => Object.keys(p.scale![h]!))),
  ].sort((a, b) => Number(a) - Number(b) || a.localeCompare(b));
  const entries: WarColorPickerSwatchInput[] = [];
  const keys: string[] = [];
  for (const hue of hues)
    for (const shade of shades) {
      const color = p.scale[hue]![shade];
      if (color === undefined) continue;
      entries.push({ color, label: `${hue} ${shade}`, id: `${hue}-${shade}` });
      keys.push(`${hue}|${shade}`);
    }
  const byHue = rec(host).matrixOrientation !== 'hues-columns';
  const layout = (items: WarColorPickerSwatch[]): Section['items'] => {
    const at = new Map(
      keys.map((k) => [k, items.find((s) => s.id === k.replace('|', '-'))]),
    );
    void items;
    const out: Section['items'] = [];
    const rows = byHue ? hues : shades;
    const cols = byHue ? shades : hues;
    for (const r of rows)
      for (const c of cols)
        out.push(at.get(byHue ? `${r}|${c}` : `${c}|${r}`) ?? 'gap');
    return out;
  };
  return { entries, hues, shades, layout };
}

const tokenState = new WeakMap<
  SwatchesHost,
  { name?: string; selecting?: boolean; last?: string; wired?: boolean }
>();

export const tokenOf = (host: SwatchesHost) => {
  let t = tokenState.get(host);
  if (!t) tokenState.set(host, (t = {}));
  return t;
};

/** Design-token swatches: object values, or custom properties read from the scope element. */
export function resolveTokens(
  host: SwatchesHost,
  p: WarColorPickerPalette,
): WarColorPickerSwatch[] {
  const source = strOf(
    rec(host).tokenSource,
    Array.isArray(p.tokens) ? 'cssVariables' : 'object',
  );
  const prefix = strOf(rec(host).tokenPrefix, '');
  const scope =
    rec(host).tokenScope === 'document'
      ? host.ownerDocument.documentElement
      : host;
  const style = host.ownerDocument.defaultView?.getComputedStyle(scope);
  const pairs: [string, string][] = Array.isArray(p.tokens)
    ? p.tokens.map((n) => [n, style?.getPropertyValue(n).trim() ?? ''])
    : Object.entries(p.tokens ?? {}).map(([n, v]) => [
        n,
        source === 'cssVariables'
          ? (style?.getPropertyValue(v).trim() ?? '')
          : v,
      ]);
  const entries: WarColorPickerSwatchInput[] = [];
  const map: Record<string, string> = {};
  for (const [name, value] of pairs) {
    const c = value ? host.parseAny(value) : undefined;
    if (!c) {
      host.warn(`Token ${name} does not resolve to a color and was skipped.`);
      continue;
    }
    entries.push({
      color: c,
      label: name.startsWith(prefix) ? name.slice(prefix.length) : name,
      id: name,
    });
    map[name] = cssHex({ h: c.h, s: c.s, v: c.v, a: c.a ?? 1 });
  }
  const list = swatchList(host, entries, p.id);
  list.forEach((sw) => (sw.token = sw.id));
  const t = tokenOf(host);
  const json = JSON.stringify(map);
  if (t.last !== json) {
    t.last = json;
    queueMicrotask(() =>
      host.event('tokensResolved', { palette: p.id, tokens: map }),
    );
  }
  return list;
}

export const referenceOf = (host: SwatchesHost, name: string) =>
  shown(
    rec(host).tokenReferenceFormat,
    rec(host).tokenSource === 'cssVariables' || name.startsWith('--')
      ? 'var({name})'
      : '{name}',
  ).replace('{name}', name);

export function wireTokens(host: SwatchesHost): void {
  const t = tokenOf(host);
  if (t.wired) return;
  t.wired = true;
  host.addEventListener('valueChange', () => {
    if (t.selecting || t.name === undefined) return;
    t.name = undefined;
    host.event('tokenChange', {
      token: null,
      reference: null,
      value: host.currentValue,
    });
  });
}

export function selectToken(host: SwatchesHost, sw: WarColorPickerSwatch): void {
  const t = tokenOf(host);
  t.selecting = true;
  select(host, sw, 'token');
  t.selecting = false;
  t.name = sw.token;
  const reference = referenceOf(host, sw.token!);
  const mode = strOf(rec(host).tokenOutput, 'resolved');
  host.event('tokenChange', {
    token: sw.token,
    reference,
    color: cssHex(sw.color),
    value: mode === 'reference' ? reference : cssHex(sw.color),
    output: mode,
  });
}
