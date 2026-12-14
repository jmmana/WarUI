import { html, nothing, type TemplateResult } from 'lit';
import { WarColorPicker } from './war-color-picker.js';
import { channels, type WarColorPickerColor } from './color.js';
import { features, type SwatchesHost } from './features.js';
import {
  importPalette,
  type WarColorPickerImportFormat,
} from './swatch-import.js';

export interface WarColorPickerSwatchInput {
  color: string | WarColorPickerColor;
  label?: string;
  id?: string;
}
export type WarColorPickerSwatchEntry =
  string | WarColorPickerColor | WarColorPickerSwatchInput;
export interface WarColorPickerSwatch {
  color: Required<WarColorPickerColor>;
  label?: string;
  id?: string;
  index: number;
  paletteId?: string;
  token?: string;
}

const CSS = `.search{display:flex;gap:8px;align-items:center;margin-block-end:6px}
.count{font-size:12px}
.sw .tpl{pointer-events:none}
.gh{margin:8px 0 4px;font-size:12px;font-weight:600;background:none;border:0;padding:0;color:inherit}
.tabs{display:flex;gap:4px;overflow-x:auto}
.matrix{grid-template-columns:auto repeat(var(--mcols,8),var(--war-swatch-size,var(--_size)))!important}
.ch,.rh{font-size:11px;align-self:center;justify-self:center}
.gap{display:block}
.swatches{display:grid;gap:var(--war-swatch-gap,4px);grid-template-columns:repeat(var(--cols,8),var(--war-swatch-size,24px))}
.sw{box-sizing:border-box;inline-size:var(--war-swatch-size,24px);block-size:var(--war-swatch-size,24px);padding:0;border:1px solid var(--war-color-border,currentColor);border-radius:var(--war-swatch-radius,4px);background:var(--sw);cursor:pointer}
.sw[aria-checked=true]{outline:2px solid var(--war-color-focus,currentColor);outline-offset:1px}
.sw{position:relative;inline-size:var(--war-swatch-size,var(--_size));block-size:var(--war-swatch-size,var(--_size));border-radius:var(--war-swatch-radius,var(--_radius))}
.sw::after{content:'';position:absolute;inset:-4px}
.sw[data-a]{background:linear-gradient(var(--sw),var(--sw)),conic-gradient(color-mix(in srgb,currentColor 25%,transparent) 25%,transparent 0 50%,color-mix(in srgb,currentColor 25%,transparent) 0 75%,transparent 0) 0 0/8px 8px}
.sw.none{background:transparent;background-image:linear-gradient(135deg,transparent 46%,currentColor 46% 54%,transparent 54%)}
.mark{color:var(--ind);position:absolute;inset:0;display:grid;place-items:center;font-size:12px;line-height:1}
.tip{position:absolute;inset-block-end:calc(100% + 6px);inset-inline-start:0;z-index:2;max-inline-size:16em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 6px;border-radius:4px;background:var(--war-color-surface,Canvas);color:var(--war-color-text,CanvasText);border:1px solid var(--war-color-border,currentColor);font-size:12px;pointer-events:none}
@media (forced-colors:active){.sw{border-color:CanvasText}}
.sw:focus-visible{outline:2px solid var(--war-color-focus,currentColor);outline-offset:2px}`;

type Rec = Record<string, unknown>;
const rec = (host: SwatchesHost) => host as unknown as Rec;
const strOf = (v: unknown, d: string): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : d;
const num = (host: SwatchesHost, name: string, fallback: number) => {
  const v = rec(host)[name];
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
};

const hex2 = (n: number) => n.toString(16).padStart(2, '0');
/** CSS hex colour (with alpha digits when below one) for painting a swatch. */
export function cssHex(color: Required<WarColorPickerColor>): string {
  const [r, g, b] = channels(color) as [number, number, number];
  const a = Math.round(color.a * 255);
  return `#${hex2(r)}${hex2(g)}${hex2(b)}${a < 255 ? hex2(a) : ''}`;
}
/** Format-insensitive identity of a colour: 8-bit channels and rounded alpha. */
export const colorKey = (color: Required<WarColorPickerColor>): string =>
  `${channels(color).join(',')},${Math.round(color.a * 100)}`;

/** Swatches of the picker; invalid entries are skipped with one warning each. */
export function swatchList(
  host: SwatchesHost,
  source?: WarColorPickerSwatchEntry[],
  paletteId?: string,
): WarColorPickerSwatch[] {
  const raw =
    source ??
    (rec(host).swatches as WarColorPickerSwatchEntry[] | undefined) ??
    [];
  const out: WarColorPickerSwatch[] = [];
  raw.forEach((entry, i) => {
    const input: WarColorPickerSwatchInput =
      typeof entry === 'string' || !('color' in entry)
        ? { color: entry }
        : entry;
    const parsed = input && host.parseAny(input.color);
    if (!parsed) {
      host.warn(`Invalid swatch color at index ${i} was skipped.`);
      return;
    }
    out.push({
      color: {
        h: parsed.h,
        s: parsed.s,
        v: parsed.v,
        a: parsed.a ?? 1,
      },
      label: input.label,
      id: input.id,
      index: out.length,
      paletteId,
    });
  });
  return out;
}

/** Index of the selected swatch: the first one whose colour equals the value. */
export function selectedIndex(
  host: SwatchesHost,
  list: WarColorPickerSwatch[],
): number {
  const key = colorKey(host.color);
  return list.findIndex((s) => colorKey(s.color) === key);
}

function select(
  host: SwatchesHost,
  swatch: WarColorPickerSwatch,
  source = 'preset',
): void {
  if (host.disabled || host.readonly) return;
  host.setColor(swatch.color);
  host.event('swatchSelect', {
    color: cssHex(swatch.color),
    index: swatch.index,
    source,
    paletteId: swatch.paletteId,
    label: swatch.label,
  });
}

const isRtl = (host: SwatchesHost) =>
  host.ownerDocument.defaultView?.getComputedStyle(host).direction === 'rtl';

/** Next focus index for a key, or undefined when the key is not a grid key. */
export function nextIndex(
  key: string,
  ctrl: boolean,
  at: number,
  count: number,
  cols: number,
  wrap: string,
  rtl: boolean,
): number | undefined {
  if (count === 0) return undefined;
  const row = Math.floor(at / cols);
  const rowStart = row * cols;
  const rowEnd = Math.min(count - 1, rowStart + cols - 1);
  const dir = rtl ? -1 : 1;
  const step = (delta: number) => {
    const to = at + delta;
    if (to >= 0 && to < count) {
      if (wrap === 'row' && (delta === 1 || delta === -1)) {
        if (to < rowStart) return rowEnd;
        if (to > rowEnd) return rowStart;
      }
      return to;
    }
    if (wrap === 'all') return (to + count) % count;
    return at;
  };
  switch (key) {
    case 'ArrowRight':
      return step(dir);
    case 'ArrowLeft':
      return step(-dir);
    case 'ArrowDown': {
      const to = at + cols;
      if (to < count) return to;
      // A partial last row: moving down from above a missing cell goes to the last swatch.
      return row < Math.floor((count - 1) / cols) ? count - 1 : step(cols);
    }
    case 'ArrowUp':
      return step(-cols);
    case 'Home':
      return ctrl ? 0 : rowStart;
    case 'End':
      return ctrl ? count - 1 : rowEnd;
    default:
      return undefined;
  }
}

function focusSwatch(host: SwatchesHost, index: number): void {
  viewOf(host).focus = index;
  host.requestUpdate();
  void host.updateComplete.then(() =>
    host.shadowRoot
      ?.querySelector<HTMLElement>(`.sw[data-i="${index}"]`)
      ?.focus(),
  );
}

const CHECKER = 229.5;
/** WCAG relative luminance of 8-bit channels. */
const luminance = (rgb: number[]) => {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: number, b: number) =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
/** The member of the pair with the higher contrast against the composited swatch; a tie keeps the first. */
export function indicatorColor(
  color: Required<WarColorPickerColor>,
  pair: readonly [string, string],
  parse: (text: string) => WarColorPickerColor | undefined,
): string {
  const rgb = channels(color).map((v) => v * color.a + CHECKER * (1 - color.a));
  const back = luminance(rgb);
  const score = (text: string) => {
    const c = parse(text);
    return c ? ratio(luminance(channels(c)), back) : 0;
  };
  return score(pair[1]) > score(pair[0]) ? pair[1] : pair[0];
}
const SIZES: Record<string, number> = { sm: 16, md: 24, lg: 32 };
const shown = (e: unknown, fallback: string) =>
  typeof e === 'string' && e !== '' ? e : fallback;

interface View {
  focus: number | undefined;
  tip: number | undefined;
  timer: number | undefined;
}
const views = new WeakMap<SwatchesHost, View>();
const viewOf = (host: SwatchesHost) => {
  let v = views.get(host);
  if (!v)
    views.set(
      host,
      (v = { focus: undefined, tip: undefined, timer: undefined }),
    );
  return v;
};

function nameOf(host: SwatchesHost, sw: WarColorPickerSwatch): string {
  const fn = rec(host).swatchAriaLabel as
    ((s: WarColorPickerSwatch, i: number) => string) | undefined;
  try {
    const custom = fn?.(sw, sw.index);
    if (custom) return custom;
  } catch {
    /* fall back to the default name */
  }
  return sw.label ?? cssHex(sw.color);
}
function tipOf(host: SwatchesHost, sw: WarColorPickerSwatch): string {
  const format = rec(host).swatchTooltipFormat as
    string | ((s: WarColorPickerSwatch, i: number) => string) | undefined;
  if (typeof format === 'function') {
    try {
      const text = format(sw, sw.index);
      if (text) return text;
    } catch {
      /* the default text is used when a formatter throws */
    }
  }
  return format === 'hex' || !sw.label ? cssHex(sw.color) : sw.label;
}

export interface WarColorPickerPalette {
  id: string;
  name: string;
  swatches?: WarColorPickerSwatchEntry[];
  /** Design tokens: a name to value map, or custom property names for tokenSource cssVariables. */
  tokens?: Record<string, string> | string[];
  /** Shade scale: hue name to shade name to colour. */
  scale?: Record<string, Record<string, string | WarColorPickerColor>>;
}
interface Section {
  id: string | undefined;
  name: string | undefined;
  items: (WarColorPickerSwatch | 'none' | 'gap')[];
  matrix?: { hues: string[]; shades: string[]; byHue: boolean };
  /** Where its swatches come from; presets are the default. */
  source?: 'recent' | 'custom';
}
/** Sections in order: the plain swatches, then each named palette (empty ones are hidden). */
/** Flattens a shade scale into labelled entries and, for the matrix, a layout with gaps. */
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
const tokenOf = (host: SwatchesHost) => {
  let t = tokenState.get(host);
  if (!t) tokenState.set(host, (t = {}));
  return t;
};
/** Design-token swatches: object values, or custom properties read from the scope element. */
function resolveTokens(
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
const referenceOf = (host: SwatchesHost, name: string) =>
  shown(
    rec(host).tokenReferenceFormat,
    rec(host).tokenSource === 'cssVariables' || name.startsWith('--')
      ? 'var({name})'
      : '{name}',
  ).replace('{name}', name);
function wireTokens(host: SwatchesHost): void {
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
function selectToken(host: SwatchesHost, sw: WarColorPickerSwatch): void {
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
function sectionsOf(host: SwatchesHost): Section[] {
  const out: Section[] = [];
  const plain = swatchList(host);
  if (plain.length) out.push({ id: undefined, name: undefined, items: plain });
  const seen = new Set<string>();
  for (const p of (rec(host).palettes as WarColorPickerPalette[] | undefined) ??
    []) {
    if (seen.has(p.id)) host.warn(`Duplicate palette id: ${p.id}`);
    seen.add(p.id);
    const cells = scaleCells(host, p);
    const items = cells
      ? swatchList(host, cells.entries, p.id)
      : p.tokens
        ? resolveTokens(host, p)
        : swatchList(host, p.swatches ?? [], p.id);
    if (!items.length) continue;
    const matrix =
      cells && rec(host).paletteDisplay === 'matrix'
        ? {
            hues: cells.hues,
            shades: cells.shades,
            byHue: rec(host).matrixOrientation !== 'hues-columns',
          }
        : undefined;
    out.push({
      id: p.id,
      name: p.name,
      items: matrix ? cells!.layout(items) : items,
      matrix,
    });
  }
  const recent = recentsOf(host);
  if (rec(host).showRecent && recent.length)
    out.push({
      id: '__recent',
      name: shown(rec(host).recentLabel, 'Recent'),
      items: swatchList(host, recent, undefined),
      source: 'recent',
    });
  const custom = customsOf(host);
  if (rec(host).allowCustomAdd || custom.length)
    out.push({
      id: '__custom',
      name: shown(rec(host).customLabel, 'Custom'),
      items: swatchList(host, custom, undefined),
      source: 'custom',
    });
  let n = 0;
  for (const sec of out)
    for (const sw of sec.items) if (typeof sw === 'object') sw.index = n++;
  if (rec(host).showNoColor && out[0]) {
    const end = rec(host).noColorPosition === 'end';
    const last = out[out.length - 1]!;
    if (end) last.items.push('none');
    else out[0].items.unshift('none');
  } else if (rec(host).showNoColor)
    out.push({ id: undefined, name: undefined, items: ['none'] });
  return out;
}
type Entry = WarColorPickerSwatchEntry;
interface Collections {
  recent: Entry[];
  recentProp: unknown;
  loaded: boolean;
  custom: Entry[];
  customProp: unknown;
  customInit?: boolean;
  removed?: { entry: Entry; index: number };
  wired: boolean;
}
const collections = new WeakMap<SwatchesHost, Collections>();
const collectionsOf = (host: SwatchesHost) => {
  let c = collections.get(host);
  if (!c)
    collections.set(
      host,
      (c = {
        recent: [],
        recentProp: undefined,
        loaded: false,
        custom: [],
        customProp: undefined,
        wired: false,
      }),
    );
  return c;
};
const keyOf = (host: SwatchesHost, entry: Entry): string | undefined => {
  const input =
    typeof entry === 'string' || !('color' in entry) ? entry : entry.color;
  const c = host.parseAny(input);
  return c ? colorKey({ h: c.h, s: c.s, v: c.v, a: c.a ?? 1 }) : undefined;
};
/** Recent colours: the controlled prop when given, else the session list trimmed to recentMax. */
function recentsOf(host: SwatchesHost): Entry[] {
  const c = collectionsOf(host);
  wireRecents(host);
  const prop = rec(host).recentColors as Entry[] | undefined;
  const max = Math.max(0, Math.trunc(num(host, 'recentMax', 8)));
  return (prop ?? c.recent).slice(0, max);
}
function noteRecent(host: SwatchesHost): void {
  if (!rec(host).showRecent) return;
  if (rec(host).showNoColor && isNoColor(host)) return;
  const c = collectionsOf(host);
  const prop = rec(host).recentColors as Entry[] | undefined;
  const entry = cssHex(host.color);
  const key = colorKey(host.color);
  const list = [
    entry,
    ...(prop ?? c.recent).filter((e) => keyOf(host, e) !== key),
  ].slice(0, Math.max(0, Math.trunc(num(host, 'recentMax', 8))));
  if (!prop) c.recent = list;
  host.event('recentChange', { colors: list });
  void saveRecents(host, list);
  host.requestUpdate();
}
function wireRecents(host: SwatchesHost): void {
  const c = collectionsOf(host);
  if (c.wired) return;
  c.wired = true;
  const mode = () => strOf(rec(host).recentCommitOn, 'change');
  host.addEventListener(
    'valueChange',
    () => mode() === 'change' && noteRecent(host),
  );
  host.addEventListener(
    'swatchSelect',
    () => mode() === 'swatch' && queueMicrotask(() => noteRecent(host)),
  );
  void loadRecents(host);
  const win = host.ownerDocument.defaultView;
  win?.addEventListener('storage', (e) => {
    if (e.key === storageKey(host)) void loadRecents(host);
  });
}
const storageKey = (host: SwatchesHost) =>
  shown(rec(host).recentStorageKey, 'war-color-picker:recent');
interface Adapter {
  load(key: string): unknown;
  save(key: string, payload: unknown): unknown;
  clear(key: string): unknown;
}
/** Adapter chosen by recentStorage: memory (none), the string local, or a custom object. */
function adapterOf(
  host: SwatchesHost,
  option = 'recentStorage',
): Adapter | undefined {
  const s = rec(host)[option];
  if (s && typeof s === 'object') return s as Adapter;
  if (s !== 'local') return undefined;
  const store = host.ownerDocument.defaultView?.localStorage;
  return {
    load: (k) => {
      const raw = store?.getItem(k);
      return raw ? (JSON.parse(raw) as unknown) : undefined;
    },
    save: (k, p) => store?.setItem(k, JSON.stringify(p)),
    clear: (k) => store?.removeItem(k),
  };
}
const SCHEMA = 1;
async function loadRecents(host: SwatchesHost): Promise<void> {
  const adapter = adapterOf(host);
  if (!adapter) return;
  try {
    const payload = (await adapter.load(storageKey(host))) as
      { version?: number; colors?: unknown } | undefined;
    if (!payload) return;
    if (payload.version !== SCHEMA || !Array.isArray(payload.colors))
      throw new Error('Unsupported stored schema');
    collectionsOf(host).recent = payload.colors.filter(
      (e): e is string => typeof e === 'string' && Boolean(host.parseAny(e)),
    );
    host.requestUpdate();
  } catch (error) {
    collectionsOf(host).recent = [];
    host.event('storageError', { operation: 'load', error });
  }
}
async function saveRecents(host: SwatchesHost, list: Entry[]): Promise<void> {
  const adapter = adapterOf(host);
  if (!adapter) return;
  try {
    await adapter.save(storageKey(host), { version: SCHEMA, colors: list });
  } catch (error) {
    host.event('storageError', { operation: 'save', error });
  }
}
function clearRecent(host: SwatchesHost): void {
  const c = collectionsOf(host);
  c.recent = [];
  host.event('recentChange', { colors: [] });
  const adapter = adapterOf(host);
  if (adapter)
    void Promise.resolve()
      .then(() => adapter.clear(storageKey(host)))
      .catch((error: unknown) =>
        host.event('storageError', { operation: 'clear', error }),
      );
  host.requestUpdate();
}

/** Custom swatches: the prop is the initial list; later edits stay in memory. */
function customsOf(host: SwatchesHost): Entry[] {
  const c = collectionsOf(host);
  const prop = rec(host).customSwatches;
  if (prop !== c.customProp || !c.customInit) {
    c.customInit = true;
    c.customProp = prop;
    c.custom = [...((prop as Entry[] | undefined) ?? [])];
    void loadCustom(host);
  }
  return c.custom;
}
/** Loads stored custom swatches once and merges them with the prop (customMergeStrategy). */
async function loadCustom(host: SwatchesHost): Promise<void> {
  const adapter = adapterOf(host, 'customStorage');
  if (!adapter) return;
  const key = shown(rec(host).customStorageKey, 'war-color-picker:custom');
  try {
    let payload = (await adapter.load(key)) as
      { version?: number; swatches?: unknown } | undefined;
    if (!payload) return;
    if (payload.version !== SCHEMA) {
      const migrate = rec(host).migrateStorage as
        ((p: unknown) => typeof payload) | undefined;
      if (!migrate) throw new Error('Unsupported stored schema');
      payload = migrate(payload);
    }
    const stored = (
      Array.isArray(payload?.swatches) ? payload.swatches : []
    ).filter((e): e is string => {
      const ok = typeof e === 'string' && Boolean(host.parseAny(e));
      if (!ok)
        host.warn('A stored custom swatch with an invalid color was dropped.');
      return ok;
    });
    const c = collectionsOf(host);
    const strategy = strOf(rec(host).customMergeStrategy, 'replace');
    c.custom =
      strategy === 'prepend'
        ? [...stored, ...c.custom]
        : strategy === 'append'
          ? [...c.custom, ...stored]
          : stored;
    host.requestUpdate();
  } catch (error) {
    host.event('storageError', { operation: 'load', error });
  }
}
async function saveCustom(host: SwatchesHost): Promise<void> {
  const adapter = adapterOf(host, 'customStorage');
  if (!adapter) return;
  try {
    await adapter.save(
      shown(rec(host).customStorageKey, 'war-color-picker:custom'),
      {
        version: SCHEMA,
        swatches: collectionsOf(host).custom,
      },
    );
  } catch (error) {
    host.event('storageError', { operation: 'save', error });
  }
}
const emitCustom = (host: SwatchesHost) => {
  void saveCustom(host);
  host.event('customSwatchesChange', {
    swatches: collectionsOf(host).custom.map((e) =>
      typeof e === 'string' ? e : { ...(e as object) },
    ),
  });
};
export function addCustom(
  host: SwatchesHost,
  color?: string | WarColorPickerColor,
): { ok: boolean; reason?: string } {
  const c = collectionsOf(host);
  customsOf(host);
  const reject = (reason: string) => {
    host.event('customAddRejected', { reason });
    return { ok: false, reason };
  };
  const parsed = color === undefined ? host.color : host.parseAny(color);
  if (!parsed) return reject('invalid');
  const full = { h: parsed.h, s: parsed.s, v: parsed.v, a: parsed.a ?? 1 };
  if (rec(host).showNoColor && color === undefined && isNoColor(host))
    return reject('no-color');
  if (c.custom.length >= Math.max(0, Math.trunc(num(host, 'customMax', 16))))
    return reject('max');
  const key = colorKey(full);
  if (
    !rec(host).allowDuplicates &&
    c.custom.some((e) => keyOf(host, e) === key)
  )
    return reject('duplicate');
  c.custom.push(cssHex(full));
  emitCustom(host);
  host.requestUpdate();
  return { ok: true };
}
export function removeCustom(host: SwatchesHost, index: number): boolean {
  const c = collectionsOf(host);
  customsOf(host);
  if (
    rec(host).allowCustomRemove === false ||
    index < 0 ||
    index >= c.custom.length
  )
    return false;
  const [entry] = c.custom.splice(index, 1);
  c.removed = { entry: entry!, index };
  emitCustom(host);
  host.requestUpdate();
  if (c.custom.length === 0)
    void host.updateComplete.then(() =>
      host.shadowRoot?.querySelector<HTMLElement>('button.add')?.focus(),
    );
  else focusSwatch(host, viewOf(host).focus ?? 0);
  return true;
}
/** Moves a custom swatch; both indexes are clamped to the list. */
export function moveCustom(
  host: SwatchesHost,
  from: number,
  to: number,
): boolean {
  const c = collectionsOf(host);
  customsOf(host);
  const last = c.custom.length - 1;
  const a = Math.min(last, Math.max(0, from));
  const b = Math.min(last, Math.max(0, to));
  if (last < 1 || a === b) return false;
  const [entry] = c.custom.splice(a, 1);
  c.custom.splice(b, 0, entry!);
  emitCustom(host);
  host.requestUpdate();
  return true;
}
/** Starts a pointer drag of a custom swatch; the drop target is the swatch under the pointer. */
function dragCustom(host: SwatchesHost, e: PointerEvent, local: number): void {
  if (
    !rec(host).allowCustomReorder ||
    e.button !== 0 ||
    host.disabled ||
    host.readonly
  )
    return;
  const root = host.shadowRoot!;
  let dragging = false;
  const finish = (cancel: boolean, ev?: PointerEvent) => {
    root.removeEventListener('pointermove', move as EventListener);
    root.removeEventListener('pointerup', up as EventListener);
    root.removeEventListener('pointercancel', abort);
    host.ownerDocument.removeEventListener('keydown', esc, true);
    if (!dragging) return;
    const target =
      ev &&
      (
        root.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null
      )?.closest<HTMLElement>('.custom-grid .sw');
    const to = target ? Number(target.dataset.local) : -1;
    const ok = !cancel && to >= 0;
    if (ok) moveCustom(host, local, to);
    host.event('reorderEnd', {
      from: local,
      to: ok ? to : local,
      cancelled: !ok,
    });
  };
  const move = (m: PointerEvent) => {
    if (
      !dragging &&
      Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) > 4
    ) {
      dragging = true;
      host.event('reorderStart', { from: local });
    }
  };
  const up = (u: PointerEvent) => finish(false, u);
  const abort = () => finish(true);
  const esc = (k: KeyboardEvent) => {
    if (k.key === 'Escape') {
      k.stopPropagation();
      finish(true);
    }
  };
  root.addEventListener('pointermove', move as EventListener);
  root.addEventListener('pointerup', up as EventListener);
  root.addEventListener('pointercancel', abort);
  host.ownerDocument.addEventListener('keydown', esc, true);
}
function undoCustom(host: SwatchesHost): boolean {
  const c = collectionsOf(host);
  if (!c.removed) return false;
  c.custom.splice(c.removed.index, 0, c.removed.entry);
  c.removed = undefined;
  emitCustom(host);
  host.requestUpdate();
  return true;
}
function customControls(host: SwatchesHost): TemplateResult | typeof nothing {
  const c = collectionsOf(host);
  const max = Math.max(0, Math.trunc(num(host, 'customMax', 16)));
  const noColor = Boolean(rec(host).showNoColor) && isNoColor(host);
  return html`${
    rec(host).allowCustomAdd
      ? html`<button
          type="button"
          class="add"
          aria-label="Add current color"
          ?disabled=${host.disabled || host.readonly || c.custom.length >= max || noColor}
          @click=${() => addCustom(host)}
        >
          +
        </button>`
      : nothing
  }${
    c.removed
      ? html`<button
          type="button"
          class="undo"
          @click=${() => undoCustom(host)}
        >
          Undo
        </button>`
      : nothing
  }`;
}

const searchState = new WeakMap<SwatchesHost, string>();
/** Case-insensitive substring match on label, id, palette and hex (with or without the hash). */
function matchSwatch(
  host: SwatchesHost,
  sw: WarColorPickerSwatch,
  query: string,
): boolean {
  const custom = rec(host).swatchFilter as
    ((s: WarColorPickerSwatch, q: string) => boolean) | undefined;
  if (custom) {
    try {
      return Boolean(custom(sw, query));
    } catch {
      /* fall through to the default match */
    }
  }
  const q = query.trim().toLowerCase().replace(/^#/, '');
  if (!q) return true;
  return [sw.label, sw.id, sw.paletteId, cssHex(sw.color).slice(1)].some((f) =>
    f?.toLowerCase().includes(q),
  );
}
function filterSections(
  host: SwatchesHost,
  secs: Section[],
  query: string,
): Section[] {
  return secs
    .map((sec) => ({
      ...sec,
      items: sec.items.filter(
        (x) => typeof x !== 'object' || matchSwatch(host, x, query),
      ),
    }))
    .filter((sec) => sec.items.some((x) => typeof x === 'object'));
}
const searchBox = (host: SwatchesHost, count: number, query: string) =>
  html`<div class="search">
    <input
      type="search"
      data-f="swatch-search"
      aria-label="Search swatches"
      placeholder=${shown(rec(host).swatchSearchPlaceholder, 'Search colors')}
      .value=${query}
      @input=${(e: Event) => {
        const q = (e.target as HTMLInputElement).value;
        searchState.set(host, q);
        host.event('searchChange', { query: q });
        host.requestUpdate();
      }}
    />
    <span class="count" role="status" aria-live="polite"
      >${query ? (count ? `${count} results` : 'No matching swatches') : ''}</span
    >
  </div>`;

const collapsed = new WeakMap<SwatchesHost, Set<string>>();
const activeTab = new WeakMap<SwatchesHost, string>();

function render(host: SwatchesHost): TemplateResult | undefined {
  const only = Boolean(rec(host).swatchOnly);
  const searching = Boolean(rec(host).swatchSearch);
  const all0 = sectionsOf(host);
  const query = searching ? (searchState.get(host) ?? '') : '';
  const secs = query ? filterSections(host, all0, query) : all0;
  if (all0.length === 0 && !searching)
    return only ? html`<p role="status">No swatches available.</p>` : undefined;
  if (secs.length === 0)
    return html`<section data-panel="swatches" aria-label="Swatches">
      ${searchBox(host, 0, query)}
    </section>`;
  const template = rec(host).swatchTemplate as
    ((ctx: Record<string, unknown>) => TemplateResult | string) | undefined;
  if (template)
    queueMicrotask(
      () =>
        void host.updateComplete.then(() => {
          if (
            host.shadowRoot?.querySelector(
              '.sw button, .sw a[href], .sw input, .sw select, .sw textarea',
            )
          )
            host.warn(
              'swatchTemplate content must not contain interactive controls.',
            );
        }),
    );
  const flat = secs.flatMap((s) => s.items);
  const all = flat.filter(
    (x): x is WarColorPickerSwatch => typeof x === 'object',
  );
  const cols = Math.max(1, Math.trunc(num(host, 'swatchColumns', 8)));
  const noneActive = Boolean(rec(host).showNoColor) && isNoColor(host);
  const preferred = rec(host).selectedPaletteId as string | undefined;
  const key = colorKey(host.color);
  const matches = (sw: WarColorPickerSwatch) => colorKey(sw.color) === key;
  wireTokens(host);
  const tk = tokenOf(host);
  const incoming =
    typeof rec(host).value === 'string'
      ? (rec(host).value as string)
      : undefined;
  if (incoming && tk.name === undefined) {
    const hit = all.find(
      (sw) => sw.token && referenceOf(host, sw.token) === incoming,
    );
    if (hit) tk.name = hit.token;
  }
  const tokenSw =
    tk.name === undefined ? undefined : all.find((sw) => sw.token === tk.name);
  if (tokenSw && colorKey(tokenSw.color) !== key)
    queueMicrotask(() => {
      tk.selecting = true;
      host.setColor(tokenSw.color);
      tk.selecting = false;
    });
  const pickedSw = noneActive
    ? undefined
    : (tokenSw ??
      ((preferred &&
        all.find((sw) => sw.paletteId === preferred && matches(sw))) ||
        all.find(matches)));
  const view = viewOf(host);
  const layout = strOf(rec(host).paletteLayout, 'groups');
  const named = secs.filter((s) => s.id !== undefined);
  const tabbed = layout === 'tabs' && named.length > 0;
  const controlled = rec(host).activePaletteId as string | undefined;
  const wanted =
    controlled ??
    activeTab.get(host) ??
    (rec(host).autoActivateSelectedTab && pickedSw?.paletteId) ??
    undefined;
  const active = named.find((s) => s.id === wanted) ?? named[0];
  const visible = tabbed ? [active!] : secs;
  const none = flat.indexOf('none');
  const tabIndex =
    view.focus ??
    (noneActive && none >= 0
      ? none
      : pickedSw
        ? flat.indexOf(pickedSw)
        : (() => {
            const v0 = visible[0]!;
            const off = secs
              .slice(0, secs.indexOf(v0))
              .reduce((n, x) => n + x.items.length, 0);
            return (
              off +
              Math.max(
                0,
                v0.items.findIndex((x) => typeof x === 'object'),
              )
            );
          })());
  const wrap = strOf(rec(host).keyboardWrap, 'none');
  let size = SIZES[String(rec(host).swatchSize)] ?? num(host, 'swatchSize', 24);
  if (size < 12) {
    host.warn('swatchSize below 12 was clamped to 12.');
    size = 12;
  }
  const shape = strOf(rec(host).swatchShape, 'rounded');
  const radius = shape === 'circle' ? '50%' : shape === 'square' ? '0' : '4px';
  const pair = (rec(host).indicatorContrastColors as
    [string, string] | undefined) ?? [`#${'0'.repeat(6)}`, `#${'f'.repeat(6)}`];
  const indicator = strOf(rec(host).selectedIndicator, 'check');
  const tips = rec(host).swatchTooltip !== false;
  const delay = num(host, 'swatchTooltipDelay', 300);
  const css =
    CSS +
    `.swatches{--cols:${cols};--_size:${size}px;--_radius:${radius};gap:${Math.max(num(host, 'swatchGap', 4), num(host, 'minTargetSize', 24) - size)}px}` +
    secs
      .filter((x) => x.matrix)
      .map(
        (x) =>
          `.matrix[data-sec="${x.id}"]{--mcols:${x.matrix!.byHue ? x.matrix!.shades.length : x.matrix!.hues.length}}`,
      )
      .join('') +
    flat
      .map((sw, i) =>
        typeof sw !== 'object'
          ? ''
          : `.sw[data-i="${i}"]{--sw:${cssHex(sw.color)};--ind:${indicatorColor(sw.color, pair, (t) => host.parseAny(t))}}`,
      )
      .join('');
  const hide = () => {
    window.clearTimeout(view.timer);
    if (view.tip !== undefined) {
      view.tip = undefined;
      host.requestUpdate();
    }
  };
  const show = (i: number, wait: number) => {
    window.clearTimeout(view.timer);
    const run = () => {
      view.tip = i;
      host.requestUpdate();
    };
    if (wait > 0) view.timer = window.setTimeout(run, wait);
    else run();
  };
  const grid = (sec: Section) => {
    const base = secs
      .slice(0, secs.indexOf(sec))
      .reduce((n, x) => n + x.items.length, 0);
    const m = sec.matrix;
    const colsHere = m ? (m.byHue ? m.shades.length : m.hues.length) : cols;
    const heads = m && rec(host).showScaleHeaders !== false;
    const rowNames = m ? (m.byHue ? m.hues : m.shades) : [];
    const colNames = m ? (m.byHue ? m.shades : m.hues) : [];
    return html`<div
      class=${`swatches${sec.source === 'custom' ? ' custom-grid' : ''}${m ? ' matrix' : ''}`}
      data-sec=${sec.id ?? ''}
      role=${m ? 'grid' : 'radiogroup'}
      aria-label=${sec.name ?? 'Preset colors'}
      @focusout=${(e: FocusEvent) => {
        if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node))
          view.focus = undefined;
        hide();
      }}
    >
      ${
        heads
          ? html`<span class="corner"></span>${colNames.map(
                (c) => html`<span role="columnheader" class="ch">${c}</span>`,
              )}`
          : nothing
      }
      ${sec.items.map((entry, local) => {
        const i = base + local;
        const rowHead =
          heads && local % colsHere === 0
            ? html`<span role="rowheader" class="rh"
                >${rowNames[local / colsHere]}</span
              >`
            : nothing;
        if (entry === 'gap')
          return html`${rowHead}<span
              class="gap"
              role="gridcell"
              aria-hidden="true"
            ></span>`;
        const isNone = entry === 'none';
        const sw = isNone ? undefined : entry;
        const name = isNone
          ? shown(rec(host).noColorLabel, 'No color')
          : nameOf(host, sw!);
        const text = isNone ? name : tipOf(host, sw!);
        const checked = isNone ? noneActive : sw === pickedSw;
        return html`${rowHead}<button
            type="button"
            class=${`sw${isNone ? ' none' : ''}`}
            role=${m ? 'gridcell' : 'radio'}
            data-i=${i}
            data-local=${local}
            data-a=${sw && sw.color.a < 1 && rec(host).showCheckerboard !== false ? '' : nothing}
            aria-checked=${m ? nothing : checked ? 'true' : 'false'}
            aria-selected=${m ? (checked ? 'true' : 'false') : nothing}
            aria-label=${name}
            aria-describedby=${tips && view.tip === i && text !== name ? `${host.panelId}-tip` : nothing}
            tabindex=${i === tabIndex ? '0' : '-1'}
            ?disabled=${host.disabled}
            @click=${() => (isNone ? selectNone(host) : sw!.token ? selectToken(host, sw!) : select(host, sw!, sec.source ?? 'preset'))}
            @pointerenter=${() => tips && show(i, delay)}
            @pointerleave=${hide}
            @pointerdown=${(e: PointerEvent) => {
              if (sec.source === 'custom') dragCustom(host, e, local);
              if (tips && e.pointerType === 'touch') show(i, 500);
            }}
            @pointerup=${(e: PointerEvent) =>
              e.pointerType === 'touch' && window.clearTimeout(view.timer)}
            @focus=${() => {
              if (view.focus !== i) {
                view.focus = i;
                host.event('focusedSwatchChange', { index: i });
              }
              if (tips) show(i, 0);
            }}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === 'Escape' && view.tip !== undefined) {
                e.stopPropagation();
                hide();
                return;
              }
              const to = nextIndex(
                e.key,
                e.ctrlKey || e.metaKey,
                local,
                sec.items.length,
                colsHere,
                wrap,
                isRtl(host),
              );
              if (
                e.altKey &&
                sec.source === 'custom' &&
                rec(host).allowCustomReorder &&
                (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
              ) {
                e.preventDefault();
                const dir =
                  (e.key === 'ArrowRight' ? 1 : -1) * (isRtl(host) ? -1 : 1);
                if (moveCustom(host, local, local + dir))
                  focusSwatch(host, i + dir);
                return;
              }
              if (
                (e.key === 'Delete' || e.key === 'Backspace') &&
                sec.source === 'custom' &&
                sw
              ) {
                e.preventDefault();
                removeCustom(host, local);
                return;
              }
              if (to === undefined) return;
              e.preventDefault();
              let target = to;
              for (
                let n = 0;
                sec.items[target] === 'gap' && n < sec.items.length;
                n++
              )
                target =
                  nextIndex(
                    e.key,
                    e.ctrlKey || e.metaKey,
                    target,
                    sec.items.length,
                    colsHere,
                    wrap,
                    isRtl(host),
                  ) ?? local;
              if (sec.items[target] === 'gap') return;
              if (target !== local) focusSwatch(host, base + target);
            }}
          >
            ${
              template && sw
                ? (() => {
                    try {
                      return template({
                        color: cssHex(sw.color),
                        label: sw.label,
                        index: sw.index,
                        selected: checked,
                        focused: view.focus === i,
                        paletteId: sw.paletteId,
                      });
                    } catch {
                      return nothing;
                    }
                  })()
                : nothing
            }
            ${
              checked && indicator !== 'none'
                ? html`<span class="mark" aria-hidden="true"
                    >${indicator === 'check' ? '✓' : ''}</span
                  >`
                : nothing
            }
            ${
              tips && view.tip === i
                ? html`<span
                    class="tip"
                    role="tooltip"
                    id=${`${host.panelId}-tip`}
                    >${text}</span
                  >`
                : nothing
            }
          </button>`;
      })}
    </div>`;
  };
  const closed = collapsed.get(host) ?? new Set<string>();
  const group = (sec: Section) => {
    if (sec.id === undefined || !sec.name) return grid(sec);
    const extra = sec.source === 'custom' ? customControls(host) : nothing;
    const open = !closed.has(sec.id);
    const id = `${host.panelId}-g-${sec.id}`;
    return html`<div class="group" role="group" aria-labelledby=${id}>
      ${
        rec(host).collapsibleGroups
          ? html`<button
              type="button"
              id=${id}
              class="gh"
              aria-expanded=${open ? 'true' : 'false'}
              aria-controls=${`${id}-body`}
              @click=${() => {
                const set = collapsed.get(host) ?? new Set<string>();
                if (set.has(sec.id!)) set.delete(sec.id!);
                else set.add(sec.id!);
                collapsed.set(host, set);
                host.requestUpdate();
              }}
            >
              ${sec.name}
            </button>`
          : html`<h4 id=${id} class="gh">${sec.name}</h4>`
      }
      <div id=${`${id}-body`} ?hidden=${!open}>${grid(sec)}${extra}</div>
    </div>`;
  };
  const tabs = () =>
    named.length < 2
      ? nothing
      : html`<div role="tablist" aria-label="Palettes" class="tabs">
          ${named.map(
            (sec) =>
              html`<button
                type="button"
                role="tab"
                data-tab=${sec.id!}
                aria-selected=${sec === active ? 'true' : 'false'}
                tabindex=${sec === active ? '0' : '-1'}
                @click=${() => switchTab(host, sec.id!)}
                @keydown=${(e: KeyboardEvent) => {
                  const at = named.indexOf(sec);
                  const to =
                    e.key === 'ArrowRight'
                      ? (at + 1) % named.length
                      : e.key === 'ArrowLeft'
                        ? (at + named.length - 1) % named.length
                        : e.key === 'Home'
                          ? 0
                          : e.key === 'End'
                            ? named.length - 1
                            : -1;
                  if (to < 0) return;
                  e.preventDefault();
                  switchTab(host, named[to]!.id!);
                  void host.updateComplete.then(() =>
                    host.shadowRoot
                      ?.querySelector<HTMLElement>(
                        `[data-tab="${named[to]!.id}"]`,
                      )
                      ?.focus(),
                  );
                }}
              >
                ${sec.name}
              </button>`,
          )}
        </div>`;
  const count = all.length;
  return html`<section data-panel="swatches" aria-label="Swatches">
    <style>
      ${css}
    </style>
    ${searching ? searchBox(host, count, query) : nothing}
    ${tabbed ? tabs() : nothing}
    ${
      tabbed
        ? html`<div role="tabpanel" aria-label=${active!.name!}>
            ${grid(active!)}
          </div>`
        : visible.map(group)
    }
  </section>`;
}
function switchTab(host: SwatchesHost, id: string): void {
  if (rec(host).activePaletteId === undefined) activeTab.set(host, id);
  host.event('activePaletteChange', { id });
  host.requestUpdate();
}
const isNoColor = (host: SwatchesHost): boolean => {
  const value = shown(rec(host).noColorValue, 'transparent');
  return value === 'transparent'
    ? host.color.a === 0
    : host.currentValue === value;
};
function selectNone(host: SwatchesHost): void {
  if (host.disabled || host.readonly) return;
  const value = shown(rec(host).noColorValue, 'transparent');
  if (!rec(host).showAlpha)
    host.warn(
      'showNoColor needs showAlpha so a transparent value can be kept.',
    );
  host.setColor(host.parseAny(value) ?? { ...host.color, a: 0 });
  host.event('swatchSelect', {
    color: value,
    index: -1,
    source: 'none',
  });
}

for (const [name, type] of [
  ['swatchColumns', Number],
  ['keyboardWrap', String],
  ['swatchOnly', Boolean],
  ['swatchSearch', Boolean],
  ['swatchSearchPlaceholder', String],
  ['paletteDisplay', String],
  ['showScaleHeaders', Boolean],
  ['matrixOrientation', String],
  ['tokenSource', String],
  ['tokenPrefix', String],
  ['tokenScope', String],
  ['tokenOutput', String],
  ['tokenReferenceFormat', String],
  ['showRecent', Boolean],
  ['recentMax', Number],
  ['recentCommitOn', String],
  ['recentStorageKey', String],
  ['recentLabel', String],
  ['customLabel', String],
  ['allowCustomAdd', Boolean],
  ['allowCustomRemove', Boolean],
  ['allowCustomReorder', Boolean],
  ['customStorageKey', String],
  ['customMergeStrategy', String],
  ['allowDuplicates', Boolean],
  ['customMax', Number],
  ['paletteLayout', String],
  ['collapsibleGroups', Boolean],
  ['activePaletteId', String],
  ['autoActivateSelectedTab', Boolean],
  ['selectedPaletteId', String],
  ['swatchTooltip', Boolean],
  ['swatchTooltipDelay', Number],
  ['swatchShape', String],
  ['swatchGap', Number],
  ['selectedIndicator', String],
  ['showCheckerboard', Boolean],
  ['showNoColor', Boolean],
  ['noColorValue', String],
  ['noColorLabel', String],
  ['noColorPosition', String],
  ['allowCustomValue', Boolean],
] as const)
  WarColorPicker.createProperty(name, {
    type,
    attribute: name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
  });
for (const name of [
  'swatches',
  'swatchFilter',
  'swatchTemplate',
  'recentColors',
  'recentStorage',
  'customSwatches',
  'customStorage',
  'migrateStorage',
  'palettes',
  'swatchTooltipFormat',
  'swatchAriaLabel',
  'swatchSize',
  'indicatorContrastColors',
])
  WarColorPicker.createProperty(name, { attribute: false });
Object.defineProperties(WarColorPicker.prototype, {
  importPalette: {
    value(
      this: SwatchesHost,
      data: unknown,
      format: WarColorPickerImportFormat,
    ) {
      return importPalette(data, format, (text) =>
        Boolean(this.parseAny(text)),
      );
    },
  },
  clearRecent: {
    value(this: SwatchesHost) {
      clearRecent(this);
    },
  },
  addCustomSwatch: {
    value(this: SwatchesHost, color?: string | WarColorPickerColor) {
      return addCustom(this, color);
    },
  },
  moveCustomSwatch: {
    value(this: SwatchesHost, from: number, to: number) {
      return moveCustom(this, from, to);
    },
  },
  removeCustomSwatch: {
    value(this: SwatchesHost, index: number) {
      return removeCustom(this, index);
    },
  },
});
Object.defineProperty(WarColorPicker.prototype, 'focusSwatch', {
  value(this: SwatchesHost, index: number) {
    const list = swatchList(this);
    if (list.length)
      focusSwatch(this, Math.min(list.length - 1, Math.max(0, index)));
  },
});

features.swatches = { render };
