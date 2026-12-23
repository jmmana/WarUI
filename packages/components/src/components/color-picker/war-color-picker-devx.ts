import { WarColorPicker } from './war-color-picker.js';
import { codeFor, DEPRECATIONS, SEMVER_POLICY_URL, API_VERSION, WARNING_CODES } from './devx-data.js';
import { track, listen } from './teardown.js';
import { features } from './features.js';
import { type Host, production, rec, priv, call } from './war-color-picker-devx-internals.js';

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

export function emitWarning(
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
export type { Stability, ApiEntry } from './war-color-picker-devx-api.js';
export { PUBLIC_METHODS, getApiMetadata, searchApi, apiSnapshot, diffApi } from './war-color-picker-devx-api.js';
export type { AuditViolation, Verification } from './war-color-picker-devx-verify.js';
export { auditAccessibility, verifyKeyRow, verifyAll } from './war-color-picker-devx-verify.js';
