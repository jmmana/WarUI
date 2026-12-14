import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';
import { listen, track } from './teardown.js';
import {
  API_VERSION,
  DEPRECATIONS,
  EXPERIMENTAL,
  KEYBOARD_MAP,
  SEMVER_POLICY_URL,
  WARNING_CODES,
  codeFor,
  type KeyRow,
} from './devx-data.js';
import { SINCE_0_2_0 } from './since-020.js';

/**
 * Developer-experience layer (area 14): change callbacks, test ids, API
 * metadata, deprecations, warnings, test mode, recent colors and checks.
 */
type Host = SwatchesHost & HTMLElement;
type Rec = Record<string, unknown>;
const rec = (h: object) => h as Rec;
const priv = (h: object) =>
  h as unknown as {
    color: Record<'h' | 's' | 'v' | 'a', number>;
    currentValue: string;
    isOpen: boolean;
    event(name: string, detail: unknown): void;
    setColor(v: unknown): void;
  };
const call = (h: object, name: string, detail: unknown) =>
  (rec(h)[name] as ((d: unknown) => void) | undefined)?.(detail);

/* ---- environment ---- */
const production = () =>
  (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env?.NODE_ENV === 'production';

/* ---- warnings ---- */
export interface WarningDetail {
  code: string;
  message: string;
  component: string;
  details: Record<string, unknown>;
}
const seen = new WeakMap<object, Set<string>>();
type Warn = (this: Host, message: string) => void;
const proto = WarColorPicker.prototype as unknown as { warn: Warn };
const baseWarn = proto.warn;
function emitWarning(
  h: Host,
  message: string,
  details: Record<string, unknown> = {},
): void {
  if (production() && rec(h).forceDevWarnings !== true) return;
  const mode = rec(h).warningMode ?? 'on';
  if (mode === 'off') return;
  const code = codeFor(message);
  let keys = seen.get(h);
  if (!keys) seen.set(h, (keys = new Set()));
  if (mode === 'once' && keys.has(code)) return;
  keys.add(code);
  const detail: WarningDetail = {
    code,
    message,
    component: 'war-color-picker',
    details,
  };
  priv(h).event('warning', detail);
  if (typeof rec(h).onWarning === 'function') call(h, 'onWarning', detail);
  else baseWarn.call(h, `${code} ${message}`);
}
proto.warn = function (this: Host, message: string) {
  emitWarning(this, message);
};

/* ---- test ids ---- */
const PART_IDS: Record<string, string> = {
  panel: 'popover',
  area: 'saturation-area',
  'area-handle': 'saturation-handle',
  'hue-track': 'hue-slider',
  'alpha-track': 'alpha-slider',
};
export const TEST_ID_PARTS = [
  'root',
  'trigger',
  'popover',
  'saturation-area',
  'saturation-handle',
  'hue-slider',
  'alpha-slider',
] as const;
function applyTestIds(h: Host): void {
  const root = h.shadowRoot;
  if (!root) return;
  const prefix =
    typeof rec(h).testIdPrefix === 'string'
      ? (rec(h).testIdPrefix as string)
      : 'war-cp';
  const strip = rec(h).stripTestIds === true;
  const set = (el: Element, id: string) =>
    strip
      ? el.removeAttribute('data-testid')
      : el.setAttribute('data-testid', `${prefix}-${id}`);
  set(h, 'root');
  for (const el of root.querySelectorAll('[data-war-part]')) {
    const part = el.getAttribute('data-war-part')!;
    set(el, PART_IDS[part] ?? part);
  }
  let i = 0;
  for (const el of root.querySelectorAll('.sw:not(.none)'))
    set(el, `swatch-${i++}`);
  for (const el of root.querySelectorAll<HTMLInputElement>('input')) {
    const name =
      el.getAttribute('data-channel') ??
      el.getAttribute('aria-label')?.toLowerCase().replace(/\s+/g, '-');
    set(
      el,
      el.type === 'text' && /hex/i.test(el.getAttribute('aria-label') ?? '')
        ? 'hex-input'
        : `channel-input-${name ?? 'field'}`,
    );
  }
}

/* ---- change callbacks, recent colors, test mode ---- */
const wired = new WeakSet<object>();
const recents = new WeakMap<object, string[]>();
function storageOf(h: Host): Storage | undefined {
  return (
    (rec(h).storageImpl as Storage | undefined) ??
    h.ownerDocument.defaultView?.localStorage
  );
}
function after(h: Host): void {
  if (!h.isConnected) return;
  applyTestIds(h);
  const r = rec(h);
  const test =
    r.testMode === true && (!production() || r.forceTestMode === true);
  if (r.testMode === true && production() && r.forceTestMode === true)
    emitWarning(h, 'Deprecated option testMode forced in a production build.');
  h.toggleAttribute('data-test-mode', test);
  if (test)
    h.style.setProperty(
      '--war-cp-animation-duration',
      `${Number(r.animationDuration ?? 0)}ms`,
    );
  if (wired.has(h)) return;
  wired.add(h);
  track(h, () => wired.delete(h));
  listen(h, h, 'valueInput', () => {
    call(h, 'onInput', { value: priv(h).currentValue });
  });
  listen(h, h, 'valueChange', () => {
    const value = priv(h).currentValue;
    call(h, 'onChangeComplete', { value });
    if (rec(h).persistRecentColors === true) {
      // eslint-disable-next-line @typescript-eslint/no-base-to-string
      const key = String(rec(h).storageKey ?? 'war-color-picker:recent');
      const list = [
        value,
        ...(recents.get(h) ?? []).filter((x) => x !== value),
      ].slice(0, 8);
      recents.set(h, list);
      storageOf(h)?.setItem(key, JSON.stringify(list));
    }
  });
}
features.after.push((h) => after(h));

/* ---- API metadata ---- */
export type Stability = 'stable' | 'experimental' | 'deprecated';
export interface ApiEntry {
  group: 'Options' | 'Events' | 'Methods' | 'CSS Variables' | 'Parts';
  name: string;
  type: string;
  default: string;
  since: string;
  stability: Stability;
  description: string;
  replacement?: string;
  removeIn?: string;
}
const EVENTS = [
  'valueInput',
  'valueChange',
  'openChange',
  'draftChange',
  'war-input',
  'war-change',
  'dragStart',
  'dragMove',
  'dragEnd',
  'dragCancel',
  'valueCommit',
  'placementChange',
  'interactOutside',
  'renderStrategyResolved',
  'canvasRedraw',
  'cacheStats',
  'panelMount',
  'panelUnmount',
  'prewarm',
  'unsupportedColorSpace',
  'debouncedChange',
  'warning',
  'pause',
  'resume',
];
export const PUBLIC_METHODS = [
  'show',
  'hide',
  'close',
  'setValue',
  'getColor',
  'getColorName',
  'checkValidity',
  'updatePosition',
  'flushChange',
  'preload',
  'destroy',
  'clearRenderCache',
  'renderCacheStats',
  'invalidateGeometry',
  'pointerReadout',
  'exportTheme',
  'importTheme',
  'auditTheme',
  'getHandleProps',
  'cloneState',
];
const words = (s: string) =>
  s
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase()
    .replace(/^on /, 'callback for ');
export function getApiMetadata(sample?: Element): ApiEntry[] {
  const dep = new Map(DEPRECATIONS.map((d) => [d.name, d]));
  const out: ApiEntry[] = [];
  const stability = (n: string): Stability =>
    dep.has(n)
      ? 'deprecated'
      : EXPERIMENTAL.includes(n)
        ? 'experimental'
        : 'stable';
  const since = (n: string) =>
    SINCE_0_2_0.includes(n) || dep.has(n) ? '0.2.0' : '0.1.0';
  const props = (
    WarColorPicker as unknown as {
      elementProperties: Map<string, { type?: unknown }>;
    }
  ).elementProperties;
  for (const [name, opts] of props) {
    if (typeof name !== 'string' || name.startsWith('_')) continue;
    const d = dep.get(name);
    out.push({
      group: 'Options',
      name,
      type:
        opts.type === Boolean
          ? 'boolean'
          : opts.type === Number
            ? 'number'
            : opts.type === String
              ? 'string'
              : 'unknown',
      default: 'undefined',
      since: since(name),
      stability: stability(name),
      description: `Sets ${words(name)}.`,
      replacement: d?.replacement,
      removeIn: d?.removeIn,
    });
  }
  for (const d of DEPRECATIONS)
    if (!out.some((e) => e.name === d.name))
      out.push({
        group: 'Options',
        name: d.name,
        type: 'unknown',
        default: 'undefined',
        since: d.since,
        stability: 'deprecated',
        description: `Deprecated alias of ${d.replacement}.`,
        replacement: d.replacement,
        removeIn: d.removeIn,
      });
  for (const name of EVENTS)
    out.push({
      group: 'Events',
      name,
      type: 'CustomEvent',
      default: '-',
      since: since(name),
      stability: 'stable',
      description: `Fires for ${words(name)}.`,
    });
  for (const name of PUBLIC_METHODS)
    out.push({
      group: 'Methods',
      name: `${name}()`,
      type: 'function',
      default: '-',
      since: name === 'cloneState' ? '0.2.0' : '0.1.0',
      stability: name === 'cloneState' ? 'experimental' : 'stable',
      description: `Calls ${words(name)}.`,
    });
  if (sample?.shadowRoot) {
    const css = [...sample.shadowRoot.querySelectorAll('style')]
      .map((s) => s.textContent)
      .join('');
    for (const v of new Set(css.match(/--war-cp-[a-z0-9-]+/g) ?? []))
      out.push({
        group: 'CSS Variables',
        name: v,
        type: 'css',
        default: 'inherit',
        since: '0.1.0',
        stability: 'stable',
        description: `Themes ${v.slice(9).replace(/-/g, ' ')}.`,
      });
    for (const part of new Set(
      [...sample.shadowRoot.querySelectorAll('[data-war-part]')].map((e) =>
        e.getAttribute('data-war-part')!,
      ),
    ))
      out.push({
        group: 'Parts',
        name: part,
        type: 'part',
        default: '-',
        since: '0.1.0',
        stability: 'stable',
        description: `Styling hook for the ${part} part.`,
      });
  }
  return out;
}
export function searchApi(
  entries: readonly ApiEntry[],
  query: string,
  stability?: Stability,
): ApiEntry[] {
  const q = query.trim().toLowerCase();
  return entries.filter(
    (e) =>
      (!stability || e.stability === stability) &&
      (!q ||
        e.name.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q)),
  );
}
export function apiSnapshot(
  version: string,
  entries = getApiMetadata(),
): string[] {
  const rank = (v: string) =>
    v
      .split('.')
      .map(Number)
      .reduce((a, n) => a * 1000 + n, 0);
  return entries
    .filter(
      (e) =>
        rank(e.since) <= rank(version) &&
        !(e.removeIn && rank(e.removeIn) <= rank(version)),
    )
    .map((e) => `${e.group}:${e.name}`)
    .sort();
}
export function diffApi(from: string, to: string, entries = getApiMetadata()) {
  const a = new Set(apiSnapshot(from, entries)),
    b = new Set(apiSnapshot(to, entries));
  return {
    added: [...b].filter((x) => !a.has(x)),
    removed: [...a].filter((x) => !b.has(x)),
  };
}

/* ---- deprecated aliases and experimental flags ---- */
for (const d of DEPRECATIONS)
  Object.defineProperty(WarColorPicker.prototype, d.name, {
    configurable: true,
    get(this: Host) {
      return rec(this)[d.replacement];
    },
    set(this: Host, v: unknown) {
      emitWarning(
        this,
        `Deprecated option ${d.name}: use ${d.replacement}; removed in ${d.removeIn}. See ${SEMVER_POLICY_URL}`,
        { replacement: d.replacement, since: d.since, removeIn: d.removeIn },
      );
      rec(this)[d.replacement] = v;
    },
  });
Object.defineProperty(WarColorPicker.prototype, 'keyboardLargeStep', {
  configurable: true,
  get(this: Host) {
    return rec(this).largeStep;
  },
  set(this: Host, v: unknown) {
    rec(this).largeStep = v;
  },
});
Object.defineProperty(WarColorPicker.prototype, 'cloneState', {
  value(this: Host) {
    const flags = rec(this).experimental as Record<string, boolean> | undefined;
    if (!flags?.cloneState)
      throw new Error(
        'WCP-E001 cloneState() is experimental: enable experimental.cloneState first.',
      );
    return { ...priv(this).color, value: priv(this).currentValue };
  },
});
Object.defineProperty(WarColorPicker.prototype, 'apiVersion', {
  get: () => API_VERSION,
});

/* ---- accessibility audit (built-in rule set) ---- */
export interface AuditViolation {
  rule: string;
  node: Element;
  message: string;
}
export function auditAccessibility(el: Element): AuditViolation[] {
  const out: AuditViolation[] = [];
  const root = el.shadowRoot;
  if (!root) return out;
  const name = (n: Element) =>
    n.getAttribute('aria-label') ||
    n.getAttribute('aria-labelledby') ||
    n.textContent?.trim() ||
    (n as HTMLInputElement).labels?.length;
  for (const n of root.querySelectorAll('[role="slider"]')) {
    if (!name(n))
      out.push({
        rule: 'aria-input-field-name',
        node: n,
        message: 'Slider has no accessible name.',
      });
    for (const a of ['aria-valuenow', 'aria-valuemin', 'aria-valuemax'])
      if (!n.hasAttribute(a))
        out.push({
          rule: 'aria-required-attr',
          node: n,
          message: `Missing ${a}.`,
        });
  }
  for (const n of root.querySelectorAll('button, input'))
    if (!name(n) && (n as HTMLInputElement).type !== 'hidden')
      out.push({
        rule: n.tagName === 'BUTTON' ? 'button-name' : 'label',
        node: n,
        message: 'Control has no accessible name.',
      });
  const dialog = root.querySelector('[role="dialog"]');
  if (dialog && !name(dialog))
    out.push({
      rule: 'aria-dialog-name',
      node: dialog,
      message: 'Dialog has no accessible name.',
    });
  if (out.length)
    emitWarning(el as Host, 'No accessible name was found for a picker part.', {
      count: out.length,
    });
  return out;
}

/* ---- behaviour verification ---- */
export interface Verification {
  id: string;
  ok: boolean;
  expected?: unknown;
  actual?: unknown;
  step?: string;
}
function fire(el: Host, panel: string, key: string): void {
  const slider = el.shadowRoot?.querySelector(
    `[data-panel="${panel}"] [role="slider"]`,
  );
  slider?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
}
export function verifyKeyRow(el: Host, row: KeyRow): Verification {
  const p = priv(el);
  p.setColor({ h: 100, s: 50, v: 50, a: 0.5 });
  const before = { ...p.color };
  fire(el, row.target, row.key);
  const step =
    Number(rec(el).keyboardStep) > 0 ? Number(rec(el).keyboardStep) : 1;
  const large = Number(rec(el).largeStep) > 0 ? Number(rec(el).largeStep) : 10;
  const d = row.delta(step, large);
  const max = row.channel === 'h' ? 360 : row.channel === 'a' ? 1 : 100;
  const expected =
    typeof d === 'number'
      ? Math.min(max, Math.max(0, before[row.channel] + d))
      : d.to;
  const actual = p.color[row.channel];
  return {
    id: row.id,
    ok: Math.abs(actual - expected) < 1e-6,
    expected,
    actual,
    step: `${row.key} on ${row.target}`,
  };
}
export function verifyAll(el: Host): Verification[] {
  return KEYBOARD_MAP.map((row) => verifyKeyRow(el, row));
}

export { WARNING_CODES };

for (const name of [
  'onInput',
  'onChangeComplete',
  'testIdPrefix',
  'stripTestIds',
  'warningMode',
  'onWarning',
  'forceDevWarnings',
  'experimental',
  'testMode',
  'forceTestMode',
  'animationDuration',
  'persistRecentColors',
  'storageKey',
  'storageImpl',
])
  WarColorPicker.createProperty(name, { attribute: false });

declare module './war-color-picker.js' {
  interface WarColorPicker {
    onInput: ((detail: { value: string }) => void) | undefined;
    onChangeComplete: ((detail: { value: string }) => void) | undefined;
    testIdPrefix: string | undefined;
    stripTestIds: boolean | undefined;
    warningMode: 'on' | 'off' | 'once' | undefined;
    onWarning: ((detail: WarningDetail) => void) | undefined;
    forceDevWarnings: boolean | undefined;
    experimental: Record<string, boolean> | undefined;
    testMode: boolean | undefined;
    forceTestMode: boolean | undefined;
    animationDuration: number | undefined;
    persistRecentColors: boolean | undefined;
    storageKey: string | undefined;
    storageImpl: Storage | undefined;
    keyboardLargeStep: number | undefined;
    usePointerCapture: boolean | undefined;
    wheelEnabled: boolean | undefined;
    readonly apiVersion: string;
    cloneState(): Record<string, unknown>;
  }
}
