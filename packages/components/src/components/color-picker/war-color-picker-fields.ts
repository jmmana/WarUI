import { html, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { WarColorPicker } from './war-color-picker.js';
import { features, type FieldsHost } from './features.js';
import type { WarColorPickerColor } from './color.js';
import type { WarColorPickerFormatOptions } from './formats.js';
import { tolerantParse } from './fields-parse.js';
import {
  DEFAULT_MESSAGES,
  asciiDigits,
  expandExpression,
  INTERNAL_MAX,
  parseEntry,
  roundTo,
  toDisplay,
  unitStep,
  type WarColorPickerEntryReason,
  type WarColorPickerFieldKind,
  type WarColorPickerFieldUnit,
} from './fields-entry.js';

export type WarColorPickerChannelModel = 'rgb' | 'hsl' | 'hsv';
export type WarColorPickerCommitOn = 'enter' | 'blur' | 'enter+blur';
export type WarColorPickerAlphaFormat = 'percent' | 'decimal';

interface Channel {
  key: string;
  short: string;
  long: string;
  max: number;
}
export type WarColorPickerInvalidBehavior = 'revert' | 'keep';
const MODELS: Record<WarColorPickerChannelModel, Channel[]> = {
  rgb: [
    { key: 'r', short: 'R', long: 'Red', max: 255 },
    { key: 'g', short: 'G', long: 'Green', max: 255 },
    { key: 'b', short: 'B', long: 'Blue', max: 255 },
  ],
  hsl: [
    { key: 'h', short: 'H', long: 'Hue', max: 360 },
    { key: 's', short: 'S', long: 'Saturation', max: 100 },
    { key: 'l', short: 'L', long: 'Lightness', max: 100 },
  ],
  hsv: [
    { key: 'h', short: 'H', long: 'Hue', max: 360 },
    { key: 's', short: 'S', long: 'Saturation', max: 100 },
    { key: 'v', short: 'V', long: 'Value', max: 100 },
  ],
};
const CSS = `.fields{display:flex;/* direction is inherited from the host, so dir=rtl mirrors the order */flex-wrap:wrap;gap:6px;align-items:end}
.fields label{display:grid;gap:2px;font-size:12px}
.fields .scrub{cursor:ew-resize;touch-action:none;user-select:none}
.fields .cell{display:grid;gap:2px}
.fields .err{color:var(--war-color-danger,currentColor);font-size:12px}
.fields input{width:5em;box-sizing:border-box}
.fields input[aria-invalid=true]{outline:2px solid var(--war-color-danger,currentColor)}`;

/** Draft text of the field being edited, with the model text it started from. */
interface Draft {
  text: string;
  base: string;
}
const drafts = new WeakMap<FieldsHost, Map<string, Draft>>();
const draftsOf = (host: FieldsHost) => {
  let map = drafts.get(host);
  if (!map) drafts.set(host, (map = new Map<string, Draft>()));
  return map;
};

/** Channel values of the colour in a model (HSV is the internal model). */
export function channelValues(
  color: Required<WarColorPickerColor>,
  model: WarColorPickerChannelModel,
): Record<string, number> {
  const { h, s, v } = color;
  if (model === 'hsv') return { h, s, v };
  if (model === 'hsl') {
    const sv = s / 100,
      vv = v / 100,
      l = vv * (1 - sv / 2);
    const sl = l === 0 || l === 1 ? 0 : (vv - l) / Math.min(l, 1 - l);
    return { h, s: sl * 100, l: l * 100 };
  }
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return (
      255 * (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)))
    );
  };
  return { r: f(5), g: f(3), b: f(1) };
}
/** Colour from channel values of a model; hue is kept when saturation is zero. */
export function colorFromChannels(
  values: Record<string, number>,
  model: WarColorPickerChannelModel,
  hue: number,
  a: number,
): WarColorPickerColor {
  if (model === 'hsv') return { h: values.h!, s: values.s!, v: values.v!, a };
  if (model === 'hsl') {
    const l = values.l! / 100,
      s = values.s! / 100,
      v = l + s * Math.min(l, 1 - l);
    return {
      h: values.h!,
      s: v === 0 ? 0 : 2 * (1 - l / v) * 100,
      v: v * 100,
      a,
    };
  }
  const [r, g, b] = [values.r!, values.g!, values.b!].map((n) => n / 255) as [
    number,
    number,
    number,
  ];
  const max = Math.max(r, g, b),
    d = max - Math.min(r, g, b);
  const h =
    d === 0
      ? hue
      : 60 *
        (max === r
          ? ((g - b) / d + 6) % 6
          : max === g
            ? (b - r) / d + 2
            : (r - g) / d + 4);
  return { h, s: max === 0 ? 0 : (d / max) * 100, v: max * 100, a };
}

type Rec = Record<string, unknown>;
const rec = (host: FieldsHost) => host as unknown as Rec;
const opt = <T>(host: FieldsHost, name: string, fallback: T): T =>
  (rec(host)[name] as T | undefined) ?? fallback;
const num = (host: FieldsHost, name: string, fallback: number) => {
  const v = rec(host)[name];
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
};
const opts = (host: FieldsHost) => ({
  model: opt<WarColorPickerChannelModel>(host, 'channelModel', 'rgb'),
  commitOn: opt<WarColorPickerCommitOn>(host, 'commitOn', 'enter+blur'),
  alphaFormat: opt<WarColorPickerAlphaFormat>(host, 'alphaFormat', 'percent'),
});

const decimalOf = (host: FieldsHost): string | undefined => {
  const locale = rec(host).locale as string | undefined;
  if (!locale) return undefined;
  try {
    return new Intl.NumberFormat(locale)
      .formatToParts(1.5)
      .find((p) => p.type === 'decimal')?.value;
  } catch {
    return undefined;
  }
};
/** Number text in the picker locale, rounded to the display precision. */
const showNumber = (host: FieldsHost, n: number, digits: number): string => {
  const shown = roundTo(n, digits);
  const locale = rec(host).locale as string | undefined;
  if (!locale) return String(shown);
  try {
    return new Intl.NumberFormat(locale, {
      useGrouping: false,
      maximumFractionDigits: digits,
      ...(rec(host).numberFormat as Intl.NumberFormatOptions | undefined),
    }).format(shown);
  } catch {
    return String(shown);
  }
};
const readNumber = (host: FieldsHost, text: string): number => {
  const decimal = decimalOf(host);
  const ascii = asciiDigits(text);
  return Number(
    decimal && decimal !== '.' ? ascii.replace(decimal, '.') : ascii,
  );
};
const precisionOf = (host: FieldsHost, fallback: number) =>
  Math.min(8, Math.max(0, Math.trunc(num(host, 'displayPrecision', fallback))));

interface Fail {
  reason: WarColorPickerEntryReason;
  message?: string;
}
interface Problem {
  reason: WarColorPickerEntryReason;
  message: string;
  base: string;
}
const problems = new WeakMap<FieldsHost, Map<string, Problem>>();
const problemsOf = (host: FieldsHost) => {
  let map = problems.get(host);
  if (!map) problems.set(host, (map = new Map<string, Problem>()));
  return map;
};
function report(
  host: FieldsHost,
  key: string,
  text: string,
  fail: Fail,
  base: string,
): void {
  const messages = opt<Record<string, string>>(host, 'validationMessages', {});
  const message =
    fail.message ?? messages[fail.reason] ?? DEFAULT_MESSAGES[fail.reason];
  problemsOf(host).set(key, { reason: fail.reason, message, base });
  if (opt<string>(host, 'invalidBehavior', 'revert') === 'keep')
    draftsOf(host).set(key, { text, base });
  host.event('invalidInput', {
    value: text,
    field: key,
    reason: fail.reason,
    message,
  });
}
/** Runs the user validator on a parsed colour; a thrown error counts as invalid. */
function check(
  host: FieldsHost,
  color: WarColorPickerColor,
  field: string,
): Fail | undefined {
  const validate = opt<
    | ((color: WarColorPickerColor, info: { field: string }) => unknown)
    | undefined
  >(host, 'validate', undefined);
  if (!validate) return undefined;
  try {
    const message = validate(color, { field });
    return message
      ? {
          reason: 'custom',
          message: typeof message === 'string' ? message : 'invalid',
        }
      : undefined;
  } catch {
    return { reason: 'validate-error' };
  }
}

interface Spec {
  key: string;
  label: string;
  title: string;
  model: string;
  enter: (text: string) => Fail | undefined;
  /** Colour an intermediate text would give, for the live update mode. */
  preview?: (text: string) => WarColorPickerColor | undefined;
  /** Numeric fields only: step size, bounds and wrapping in display units. */
  numeric?: { unit: number; min: number; max: number; wrap: boolean };
}
const PLAIN_NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?\s*[a-z%]*$/i;
const timers = new WeakMap<FieldsHost, number[]>();
const stopRepeat = (host: FieldsHost) => {
  for (const t of timers.get(host) ?? []) clearTimeout(t);
  timers.delete(host);
};

/** One editable field: draft handling, commit policy, steppers, keys, scrubbing and messages. */
function field(host: FieldsHost, spec0: Spec): TemplateResult {
  let spec = spec0;
  if (spec0.numeric && rec(host).allowExpressions)
    spec = {
      ...spec0,
      enter: (text) => {
        const current = readNumber(host, spec0.model);
        const x = expandExpression(text, current);
        if (!x) return spec0.enter(text);
        host.event('expressionEvaluated', { input: text, result: x.result });
        return spec0.enter(x.text);
      },
    };
  const { key, model, numeric } = spec;
  const { commitOn } = opts(host);
  const map = draftsOf(host),
    bad = problemsOf(host);
  const draft = map.get(key);
  if (draft && draft.base !== model) map.delete(key);
  let problem = bad.get(key);
  if (problem && problem.base !== model) {
    bad.delete(key);
    problem = undefined;
  }
  const show = Boolean(opt(host, 'showValidation', false)) && problem;
  const run = () => {
    const d = map.get(key);
    if (!d || host.disabled || host.readonly) return;
    map.delete(key);
    window.clearTimeout(liveTimers.get(host));
    liveTimers.delete(host);
    const fail = spec.enter(d.text.trim());
    if (fail) report(host, key, d.text, fail, model);
    else bad.delete(key);
    host.requestUpdate();
  };
  const step = (direction: number, scale: number) => {
    if (!numeric || host.disabled || host.readonly) return;
    const current = readNumber(host, map.get(key)?.text ?? model);
    if (!Number.isFinite(current)) return;
    let next =
      current + direction * scale * num(host, 'step', 1) * numeric.unit;
    if (!numeric.wrap)
      next = Math.min(numeric.max, Math.max(numeric.min, next));
    map.delete(key);
    const fail = spec.enter(showNumber(host, next, 4));
    if (fail) report(host, key, String(next), fail, model);
    else bad.delete(key);
    host.requestUpdate();
  };
  const hold = (direction: number) => {
    stopRepeat(host);
    step(direction, 1);
    const tick = () => {
      step(direction, 1);
      timers.set(host, [
        window.setTimeout(tick, num(host, 'stepRepeatInterval', 60)),
      ]);
    };
    timers.set(host, [
      window.setTimeout(tick, num(host, 'stepRepeatDelay', 400)),
    ]);
  };
  const scrub = (e: PointerEvent) => {
    const label = e.currentTarget as HTMLElement;
    if (!numeric || e.button !== 0 || host.disabled || host.readonly) return;
    e.preventDefault();
    const start = readNumber(host, map.get(key)?.text ?? model);
    if (!Number.isFinite(start)) return;
    const lock =
      Boolean(rec(host).pointerLock) && 'requestPointerLock' in label;
    if (lock) void label.requestPointerLock();
    else label.setPointerCapture?.(e.pointerId);
    let moved = 0,
      last = start;
    const detail = (value: number) => ({ channel: key, value, start });
    host.event('scrubStart', detail(start));
    const finish = (cancel: boolean) => {
      label.removeEventListener('pointermove', move);
      label.removeEventListener('pointerup', up);
      label.removeEventListener('pointercancel', abort);
      label.ownerDocument.removeEventListener('keydown', esc, true);
      if (lock && label.ownerDocument.pointerLockElement === label)
        label.ownerDocument.exitPointerLock();
      if (cancel) spec.enter(showNumber(host, start, 4));
      host.event('scrubEnd', {
        ...detail(cancel ? start : last),
        cancelled: cancel,
      });
      host.requestUpdate();
    };
    const move = (m: PointerEvent) => {
      moved += lock ? m.movementX : m.clientX - e.clientX - moved;
      let value = roundTo(
        start + moved * num(host, 'scrubSensitivity', 1) * numeric.unit,
        4,
      );
      if (!numeric.wrap)
        value = Math.min(numeric.max, Math.max(numeric.min, value));
      if (value === last) return;
      last = value;
      spec.enter(showNumber(host, value, 4));
      host.event('scrub', detail(value));
      host.requestUpdate();
    };
    const up = () => finish(false);
    const abort = () => finish(true);
    const esc = (k: KeyboardEvent) => {
      if (k.key === 'Escape') {
        k.stopPropagation();
        finish(true);
      }
    };
    label.addEventListener('pointermove', move);
    label.addEventListener('pointerup', up);
    label.addEventListener('pointercancel', abort);
    label.ownerDocument.addEventListener('keydown', esc, true);
  };
  /** Smart paste: a number fills this channel, a whole colour replaces the colour. */
  const paste = (e: ClipboardEvent) => {
    const input = e.target as HTMLInputElement;
    const text = e.clipboardData?.getData('text')?.trim() ?? '';
    const all =
      input.selectionStart === input.selectionEnd ||
      (input.selectionStart === 0 && input.selectionEnd === input.value.length);
    if (!text || !all || host.disabled || host.readonly) return;
    if (PLAIN_NUMBER.test(text)) {
      e.preventDefault();
      map.delete(key);
      const fail = spec.enter(text);
      if (fail) report(host, key, text, fail, model);
      else bad.delete(key);
      host.event('paste', {
        target: 'channel',
        field: key,
        kind: 'number',
        value: text,
      });
      host.requestUpdate();
      return;
    }
    const r = readAny(host, text);
    if (!('color' in r)) return;
    e.preventDefault();
    map.delete(key);
    apply(host, r.color);
    host.event('parse', { input: text, format: r.format, color: r.color });
    host.event('paste', {
      target: 'channel',
      field: key,
      kind: 'color',
      format: r.format,
    });
    host.requestUpdate();
  };
  const button = (direction: number, word: string) =>
    html`<button
      type="button"
      tabindex="-1"
      data-step=${direction}
      aria-label=${`${word} ${spec.title}`}
      ?disabled=${host.disabled || host.readonly}
      @pointerdown=${(e: PointerEvent) => {
        if (e.button === 0) hold(direction);
      }}
      @pointerup=${() => stopRepeat(host)}
      @pointerleave=${() => stopRepeat(host)}
      @pointercancel=${() => stopRepeat(host)}
      @click=${(e: MouseEvent) => e.detail === 0 && step(direction, 1)}
    >
      ${direction > 0 ? '+' : '-'}
    </button>`;
  const errorId = `${host.panelId}-${key}-error`;
  return html`<div class="cell">
    <label
      ><span
        class=${numeric && rec(host).scrubbable ? 'scrub' : ''}
        @pointerdown=${numeric && rec(host).scrubbable ? scrub : nothing}
        >${spec.label}</span
      ><input
        data-f=${key}
        inputmode=${numeric ? 'decimal' : 'text'}
        autocomplete="off"
        spellcheck="false"
        aria-label=${spec.title}
        aria-invalid=${problem ? 'true' : 'false'}
        aria-describedby=${show ? errorId : nothing}
        ?disabled=${host.disabled}
        ?readonly=${host.readonly}
        .value=${live(map.get(key)?.text ?? model)}
        @input=${(e: Event) => {
          const text = (e.target as HTMLInputElement).value;
          map.set(key, { text, base: model });
          livePreview(host, spec, text);
        }}
        @paste=${numeric && rec(host).smartChannelPaste ? paste : nothing}
        @blur=${() => {
          flushLive(host, spec, map.get(key)?.text);
          if (commitOn !== 'enter') run();
        }}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Enter') {
            if (!rec(host).submitOnEnter) e.preventDefault();
            if (commitOn !== 'blur') run();
            return;
          }
          if (
            e.key === 'Escape' &&
            (map.has(key) || bad.has(key) || liveBase.has(host))
          ) {
            e.preventDefault();
            e.stopPropagation();
            discardLive(host);
            map.delete(key);
            bad.delete(key);
            host.requestUpdate();
            return;
          }
          const dir =
            e.key === 'ArrowUp' || e.key === 'PageUp'
              ? 1
              : e.key === 'ArrowDown' || e.key === 'PageDown'
                ? -1
                : 0;
          if (!dir || !numeric) return;
          e.preventDefault();
          step(
            dir,
            e.key.startsWith('Page')
              ? num(host, 'pageStep', 10)
              : e.shiftKey
                ? num(host, 'shiftStepMultiplier', 10)
                : e.altKey
                  ? num(host, 'altStepMultiplier', 0.1)
                  : 1,
          );
        }} /></label
    >${
      numeric && rec(host).showSteppers
        ? html`${button(-1, 'Decrease')}${button(1, 'Increase')}`
        : nothing
    }${
      show
        ? html`<span id=${errorId} class="err">${problem!.message}</span>`
        : nothing
    }
  </div>`;
}

/** Discards every unsaved edit and message of one picker. */
export function revertFields(host: FieldsHost): void {
  discardLive(host);
  draftsOf(host).clear();
  problemsOf(host).clear();
  host.requestUpdate();
}

const HEX = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
const formatOptions = (host: FieldsHost) =>
  rec(host).formatOptions as WarColorPickerFormatOptions | undefined;
function hexText(host: FieldsHost): string {
  const fo = formatOptions(host);
  const shorthand = rec(host).hexShorthandOutput as boolean | undefined;
  if (!features.format || !fo) return host.formatAs('hex');
  return features.format.format(host.color, 'hex', {
    ...fo,
    hexPrefix:
      opt<boolean | undefined>(host, 'hexHashPrefix', undefined) ??
      fo.hexPrefix,
    hexLength:
      shorthand === undefined ? fo.hexLength : shorthand ? 'auto' : 'long',
    alphaOutput: rec(host).forceAlphaHex ? 'always' : fo.alphaOutput,
  });
}
const legacyParse = (host: FieldsHost, text: string) => {
  const color = host.parseAny(text);
  return color
    ? { color, meta: { format: 'hex' as const, clamped: [], missing: [] } }
    : undefined;
};
export interface WarColorPickerParserPlugin {
  id: string;
  parse(text: string): WarColorPickerColor | string | undefined;
}
export interface WarColorPickerFormatterPlugin {
  id: string;
  label: string;
  format(color: Required<WarColorPickerColor>): string;
}
const registered = new WeakMap<
  FieldsHost,
  {
    parsers: WarColorPickerParserPlugin[];
    formatters: WarColorPickerFormatterPlugin[];
  }
>();
const pluginsOf = (host: FieldsHost) => {
  let r = registered.get(host);
  if (!r) registered.set(host, (r = { parsers: [], formatters: [] }));
  return {
    parsers: [
      ...opt<WarColorPickerParserPlugin[]>(host, 'parsers', []),
      ...r.parsers,
    ],
    formatters: [
      ...opt<WarColorPickerFormatterPlugin[]>(host, 'formatters', []),
      ...r.formatters,
    ],
  };
};
/** Custom parsers run in registration order, before the built-in ones; broken ones are skipped. */
function runParsers(host: FieldsHost, text: string): Read | undefined {
  for (const plugin of pluginsOf(host).parsers) {
    try {
      const out = plugin.parse(text);
      const color = out === undefined ? undefined : host.parseAny(out);
      if (color) return { color, format: plugin.id };
    } catch {
      /* a failing plugin never blocks the others */
    }
  }
  return undefined;
}
type Read =
  | { color: WarColorPickerColor; format: string; distance?: number }
  | { reason: WarColorPickerEntryReason };
/** Any supported format; the first colour found in longer text is used. */
function readAny(host: FieldsHost, text: string): Read {
  if (
    rec(host).strictParsing === true &&
    /^\s*(rgb|hsl|hsv)a\(|^\s*(rgb|hsl|hsv)\([^)]*,/i.test(text)
  )
    return { reason: 'unsupported' };
  const plugged = runParsers(host, text);
  if (plugged) return plugged;
  const fo = formatOptions(host) ?? {};
  const mapOn = rec(host).mapOn;
  const mapping = (
    mapOn === 'output' || mapOn === 'never' ? 'clip' : rec(host).gamutMapping
  ) as WarColorPickerFormatOptions['gamutMap'] | undefined;
  const parse = (t: string) =>
    features.format?.parse(t, mapping ? { ...fo, gamutMap: mapping } : fo) ??
    legacyParse(host, t);
  const accept = opt<string[] | undefined>(host, 'acceptFormats', undefined);
  let r = tolerantParse(text, parse, accept);
  if (!r.color && r.reason === 'invalid-hex') {
    const first = FIRST_COLOR.exec(text.slice(0, 256));
    if (first) r = tolerantParse(first[0], parse, accept);
  }
  if (!r.color) return { reason: r.reason ?? 'invalid-hex' };
  const color = host.parseAny(r.color);
  return color
    ? { color, format: r.format!, distance: r.distance }
    : { reason: 'invalid-hex' };
}
const FIRST_COLOR =
  /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hsv|hwb|lab|lch|oklab|oklch|color)\([^)]*\)/i;
/** Parses typed text: strict hex digits, or any supported format when tolerantParsing is on. */
export function readText(host: FieldsHost, text: string): Read {
  const plugged = rec(host).tolerantParsing
    ? undefined
    : runParsers(host, text);
  if (plugged && 'color' in plugged) {
    host.event('parse', {
      input: text,
      format: plugged.format,
      color: plugged.color,
    });
    return plugged;
  }
  if (rec(host).tolerantParsing) {
    const r = readAny(host, text);
    if ('color' in r) {
      host.event('parse', { input: text, format: r.format, color: r.color });
      noteGamut(host, text, r);
    }
    return r;
  }
  const match = HEX.exec(text);
  const color = match ? host.parseAny(`#${match[1]}`) : undefined;
  return color ? { color, format: 'hex' } : { reason: 'invalid-hex' };
}

const gamutBadge = new WeakMap<FieldsHost, string>();
/** Reports a colour mapped into sRGB and shows the badge; clears it for in-gamut values. */
function noteGamut(
  host: FieldsHost,
  input: string,
  r: { color: WarColorPickerColor; distance?: number },
): void {
  if (!r.distance || opt<string>(host, 'gamut', 'srgb') === 'none') {
    gamutBadge.delete(host);
    return;
  }
  gamutBadge.set(host, 'Adjusted to sRGB');
  host.event('gamutMap', {
    input,
    original: r.color,
    mapped: host.parseAny(r.color) ?? r.color,
    distance: r.distance,
  });
}
/** Colour before the first live edit, so one commit fires one valueChange. */
const liveBase = new WeakMap<FieldsHost, Required<WarColorPickerColor>>();
const liveTimers = new WeakMap<FieldsHost, number>();
function apply(host: FieldsHost, color: WarColorPickerColor): void {
  const base = liveBase.get(host);
  if (!base) return host.setColor(color);
  liveBase.delete(host);
  const h = rec(host) as unknown as {
    input(c: WarColorPickerColor): void;
    commit(b: WarColorPickerColor): void;
  };
  const now = host.color as unknown as Record<string, number>;
  const next = color as unknown as Record<string, number | undefined>;
  if (
    !['h', 's', 'v', 'a'].every(
      (k) => Math.abs(now[k]! - (next[k] ?? 1)) < 1e-9,
    )
  )
    h.input(color);
  h.commit(base);
}
function livePreview(host: FieldsHost, spec: Spec, text: string): void {
  if (opt<string>(host, 'updateMode', 'commit') !== 'live' || !spec.preview)
    return;
  const run = () => {
    liveTimers.delete(host);
    const color = spec.preview!(text);
    if (!color || !host.isConnected) return;
    if (!liveBase.has(host)) liveBase.set(host, { ...host.color });
    (rec(host) as unknown as { input(c: WarColorPickerColor): void }).input(
      color,
    );
  };
  window.clearTimeout(liveTimers.get(host));
  const wait = num(host, 'debounceMs', 0);
  if (wait > 0) liveTimers.set(host, window.setTimeout(run, wait));
  else run();
}
/** Flushes a pending debounce so blur or Enter never loses the last keystrokes. */
function flushLive(host: FieldsHost, spec: Spec, text: string | undefined) {
  const timer = liveTimers.get(host);
  if (timer === undefined) return;
  window.clearTimeout(timer);
  liveTimers.delete(host);
  const color = text === undefined ? undefined : spec.preview?.(text);
  if (color && !liveBase.has(host)) liveBase.set(host, { ...host.color });
  if (color)
    (rec(host) as unknown as { input(c: WarColorPickerColor): void }).input(
      color,
    );
}
/** Drops uncommitted live edits and restores the colour they started from. */
function discardLive(host: FieldsHost): void {
  window.clearTimeout(liveTimers.get(host));
  liveTimers.delete(host);
  const base = liveBase.get(host);
  if (!base) return;
  liveBase.delete(host);
  (rec(host) as unknown as { input(c: WarColorPickerColor): void }).input(base);
}

function hexField(host: FieldsHost): TemplateResult {
  const label = opt(host, 'hexFieldLabel', 'Hex color');
  const resolve = (text: string) => {
    const read = readText(host, text);
    return read;
  };
  return field(host, {
    key: 'hex',
    label,
    title: label,
    model: hexText(host),
    preview(text) {
      // Shorthand needs a commit: 3 digits may be the start of a 6 digit value.
      const digits = HEX.exec(text.trim())?.[1];
      if (!tolerantLive(host) && digits?.length !== 6 && digits?.length !== 8)
        return undefined;
      const r = resolveQuiet(host, text);
      return 'color' in r ? r.color : undefined;
    },
    enter(text) {
      const parsed = resolve(text);
      if ('reason' in parsed) return { reason: parsed.reason };
      const fail = check(host, parsed.color, 'hex');
      if (fail) return fail;
      const before = hexText(host);
      apply(host, parsed.color);
      const value = hexText(host);
      host.event('hexCommit', { value, changed: before !== value });
      if (rec(host).preserveOriginalInput && gamutBadge.has(host))
        draftsOf(host).set('hex', { text, base: value });
      return undefined;
    },
  });
}
const tolerantLive = (host: FieldsHost) => Boolean(rec(host).tolerantParsing);
const resolveQuiet = (host: FieldsHost, text: string): Read =>
  rec(host).tolerantParsing
    ? readAny(host, text)
    : (() => {
        const match = HEX.exec(text.trim());
        const color = match ? host.parseAny(`#${match[1]}`) : undefined;
        return color
          ? { color, format: 'hex' }
          : { reason: 'invalid-hex' as const };
      })();

const channelKind = (
  model: WarColorPickerChannelModel,
  key: string,
): WarColorPickerFieldKind =>
  model === 'rgb' ? 'byte' : key === 'h' ? 'angle' : 'percent';
function channelFields(host: FieldsHost): TemplateResult {
  const { model } = opts(host);
  const values = channelValues(host.color, model);
  const long = opt<string>(host, 'channelLabels', 'short') === 'long';
  const hueUnit = opt<string>(host, 'hueUnit', 'deg');
  return html`<div
    role="group"
    aria-label=${`${model.toUpperCase()} channels`}
    class="channels"
  >
    ${MODELS[model].map((c) => {
      const kind = channelKind(model, c.key);
      const unit: WarColorPickerFieldUnit =
        kind === 'angle'
          ? ['rad', 'grad', 'turn'].includes(hueUnit)
            ? (hueUnit as WarColorPickerFieldUnit)
            : 'deg'
          : kind === 'byte'
            ? opt<WarColorPickerFieldUnit>(host, 'channelUnits', 'number')
            : 'percent';
      const max = roundTo(toDisplay(INTERNAL_MAX[kind], kind, unit), 4);
      const wrap = kind === 'angle' && opt(host, 'hueWrap', true);
      const digits = precisionOf(
        host,
        unit === 'rad' || unit === 'turn' ? 4 : 2,
      );
      const text = roundTo(toDisplay(values[c.key]!, kind, unit), digits);
      const resolve = (entry: string) => {
        const r = parseEntry(entry, {
          kind,
          unit,
          allowSuffix: Boolean(rec(host).allowUnitSuffix),
          outOfRange: opt(host, 'outOfRange', 'clamp'),
          decimal: decimalOf(host),
          wrap,
        });
        if (r.reason) return { fail: { reason: r.reason } as Fail, r };
        const color = colorFromChannels(
          { ...channelValues(host.color, model), [c.key]: r.value! },
          model,
          host.color.h,
          host.color.a,
        );
        return { color, r };
      };
      return field(host, {
        key: c.key,
        label: long ? c.long : c.short,
        title: c.long,
        model: showNumber(host, wrap && text >= max ? 0 : text, digits),
        numeric: { unit: unitStep(kind, unit), min: 0, max, wrap },
        preview: (entry) => resolve(entry).color,
        enter(entry) {
          const { fail, color, r } = resolve(entry) as {
            fail?: Fail;
            color?: WarColorPickerColor;
            r: ReturnType<typeof parseEntry>;
          };
          if (fail || !color) return fail;
          const invalid = check(host, color, c.key);
          if (invalid) return invalid;
          if (r.clamped)
            host.event('clamp', {
              field: c.key,
              original: r.clamped.from,
              clamped: r.clamped.to,
            });
          if (r.typedUnit && r.typedUnit !== unit)
            host.event('unitChange', {
              field: c.key,
              from: unit,
              to: r.typedUnit,
            });
          apply(host, color);
          host.event('channelChange', {
            channel: c.key,
            value: r.value,
            model,
          });
          return undefined;
        },
      });
    })}
  </div>`;
}

function alphaField(host: FieldsHost): TemplateResult {
  const { alphaFormat } = opts(host);
  const unit: WarColorPickerFieldUnit =
    alphaFormat === 'decimal' ? 'number' : 'percent';
  const max = unit === 'percent' ? 100 : 1;
  const resolve = (entry: string) => {
    const r = parseEntry(entry, {
      kind: 'unit',
      unit,
      allowSuffix: Boolean(rec(host).allowUnitSuffix),
      outOfRange: opt(host, 'outOfRange', 'clamp'),
      decimal: decimalOf(host),
      wrap: false,
    });
    return r.reason
      ? { fail: { reason: r.reason } as Fail, r }
      : { color: { ...host.color, a: r.value! }, r };
  };
  return field(host, {
    key: 'alpha',
    label: alphaFormat === 'decimal' ? 'A' : 'A %',
    title: 'Opacity',
    model: showNumber(
      host,
      toDisplay(host.color.a, 'unit', unit),
      precisionOf(host, 2),
    ),
    numeric: { unit: unitStep('unit', unit), min: 0, max, wrap: false },
    preview: (entry) => resolve(entry).color,
    enter(entry) {
      const { fail, color, r } = resolve(entry) as {
        fail?: Fail;
        color?: WarColorPickerColor;
        r: ReturnType<typeof parseEntry>;
      };
      if (fail || !color) return fail;
      const invalid = check(host, color, 'alpha');
      if (invalid) return invalid;
      if (r.clamped)
        host.event('clamp', {
          field: 'alpha',
          original: r.clamped.from,
          clamped: r.clamped.to,
        });
      apply(host, color);
      host.event('channelChange', {
        channel: 'alpha',
        value: r.value,
        model: 'alpha',
      });
      return undefined;
    },
  });
}

const copyFormats = new WeakMap<FieldsHost, string>();
const copyQueue = new WeakMap<FieldsHost, Promise<unknown>>();
/** Text of the colour in a format; copyFormatter may rewrite it. */
function copyText(
  host: FieldsHost,
  format?: string,
): { format: string; text: string } {
  const fmt =
    format ?? copyFormats.get(host) ?? opt<string>(host, 'copyFormat', 'hex');
  const plugin = pluginsOf(host).formatters.find((f) => f.id === fmt);
  const text = plugin ? plugin.format(host.color) : host.formatAs(fmt);
  const formatter = rec(host).copyFormatter as
    ((f: string, t: string) => string) | undefined;
  return { format: fmt, text: formatter ? formatter(fmt, text) : text };
}
/** Copies the colour in the chosen format; selects the hex field when the clipboard is unavailable. */
export function copyColor(host: FieldsHost, format?: string): Promise<string> {
  const { format: fmt, text } = copyText(host, format);
  const run = async () => {
    host.event('copy', { format: fmt, text });
    const clip =
      opt<Clipboard | undefined>(host, 'clipboardImpl', undefined) ??
      host.ownerDocument.defaultView?.navigator.clipboard;
    try {
      if (!clip?.writeText) throw new Error('clipboard unavailable');
      await clip.writeText(text);
    } catch {
      host.event('copyFallback', { format: fmt, text });
      host.shadowRoot
        ?.querySelector<HTMLInputElement>('input[data-f="hex"]')
        ?.select();
    }
    return text;
  };
  const next = (copyQueue.get(host) ?? Promise.resolve()).then(run, run);
  copyQueue.set(host, next);
  return next;
}
/** Applies clipboard text; the first colour found in longer text wins. */
export function pasteText(host: FieldsHost, text: string): boolean {
  if (host.disabled || host.readonly) return false;
  const r = readAny(host, text);
  if (!('color' in r)) {
    report(host, 'paste', text, { reason: r.reason }, '');
    host.requestUpdate();
    return false;
  }
  problemsOf(host).delete('paste');
  noteGamut(host, text, r);
  const was = rec(host).inputSource;
  rec(host).inputSource = 'paste';
  apply(host, r.color);
  rec(host).inputSource = was;
  host.event('parse', { input: text, format: r.format, color: r.color });
  host.event('paste', { target: 'root', format: r.format });
  host.requestUpdate();
  return true;
}
/** Reads the clipboard after a user gesture and applies it. */
export async function pasteColor(host: FieldsHost): Promise<boolean> {
  const clip =
    opt<Clipboard | undefined>(host, 'clipboardImpl', undefined) ??
    host.ownerDocument.defaultView?.navigator.clipboard;
  if (
    opt<string>(host, 'clipboardReadPermission', 'prompt') === 'never' ||
    !clip?.readText
  ) {
    report(host, 'paste', '', { reason: 'unsupported' }, '');
    host.requestUpdate();
    return false;
  }
  try {
    return pasteText(host, await clip.readText());
  } catch {
    report(host, 'paste', '', { reason: 'unsupported' }, '');
    host.requestUpdate();
    return false;
  }
}
const wired = new WeakSet<FieldsHost>();
function wirePaste(host: FieldsHost): void {
  if (wired.has(host)) return;
  wired.add(host);
  host.addEventListener('paste', (e) => {
    // The picker also dispatches its own 'paste' notification as a CustomEvent.
    if (e instanceof CustomEvent) return;
    if (!rec(host).showPasteButton && !rec(host).pasteShortcut) return;
    const origin = e.composedPath()[0] as HTMLElement | undefined;
    if (origin && /^(INPUT|TEXTAREA)$/.test(origin.tagName)) return;
    const text = e.clipboardData?.getData('text') ?? '';
    e.preventDefault();
    pasteText(host, text);
  });
}

function actions(host: FieldsHost): TemplateResult | typeof nothing {
  const h = rec(host);
  const plugins = pluginsOf(host).formatters;
  const formats = [
    ...(opt<string[]>(host, 'copyFormats', []).length || !plugins.length
      ? opt<string[]>(host, 'copyFormats', [])
      : [opt<string>(host, 'copyFormat', 'hex')]
    ).map((f) => [f, f]),
    ...plugins.map((f) => [f.id, f.label]),
  ] as [string, string][];
  const current =
    copyFormats.get(host) ?? opt<string>(host, 'copyFormat', 'hex');
  const note = problemsOf(host).get('paste');
  const badge = gamutBadge.get(host);
  if (!h.showCopyButton && !h.showPasteButton && !badge) return nothing;
  return html`${
    h.showCopyButton
      ? html`${
            formats.length > 1
              ? html`<select
                  aria-label="Copy format"
                  data-f="copy-format"
                  @change=${(e: Event) => {
                    copyFormats.set(
                      host,
                      (e.target as HTMLSelectElement).value,
                    );
                    host.requestUpdate();
                  }}
                >
                  ${formats.map(
                    ([id, label]) =>
                      html`<option value=${id} ?selected=${id === current}>
                        ${label}
                      </option>`,
                  )}
                </select>`
              : nothing
          }<button
            type="button"
            data-copy
            aria-label=${`Copy color as ${current}`}
            @click=${() => void copyColor(host)}
          >
            Copy
          </button>`
      : nothing
  }${
    h.showPasteButton
      ? html`<button
          type="button"
          data-paste
          aria-label="Paste color"
          ?disabled=${host.disabled || host.readonly}
          @click=${() => void pasteColor(host)}
        >
          Paste
        </button>`
      : nothing
  }${
    badge ? html`<span class="badge" role="status">${badge}</span>` : nothing
  }${
    note
      ? html`<span class="err" role="status">${note.message}</span>`
      : nothing
  }`;
}

function render(host: FieldsHost): TemplateResult | undefined {
  const h = rec(host);
  wirePaste(host);
  const parts = [
    h.showHexField ? hexField(host) : nothing,
    h.showChannelFields ? channelFields(host) : nothing,
    h.showAlpha && h.showChannelFields ? alphaField(host) : nothing,
    actions(host),
  ];
  if (parts.every((p) => p === nothing)) return undefined;
  return html`<style>
      ${CSS}
    </style>
    <div class="fields" role="group" aria-label="Color fields">${parts}</div>`;
}

for (const [name, type] of [
  ['showHexField', Boolean],
  ['submitOnEnter', Boolean],
  ['hexFieldLabel', String],
  ['commitOn', String],
  ['showChannelFields', Boolean],
  ['channelModel', String],
  ['channelLabels', String],
  ['showSteppers', Boolean],
  ['scrubbable', Boolean],
  ['pointerLock', Boolean],
  ['scrubSensitivity', Number],
  ['step', Number],
  ['stepRepeatDelay', Number],
  ['stepRepeatInterval', Number],
  ['shiftStepMultiplier', Number],
  ['altStepMultiplier', Number],
  ['pageStep', Number],
  ['alphaFormat', String],
  ['channelUnits', String],
  ['allowUnitSuffix', Boolean],
  ['outOfRange', String],
  ['hueWrap', Boolean],
  ['invalidBehavior', String],
  ['showValidation', Boolean],
  ['validate', Object],
  ['validationMessages', Object],
  ['tolerantParsing', Boolean],
  ['acceptFormats', Object],
  ['strictParsing', Boolean],
  ['smartChannelPaste', Boolean],
  ['showCopyButton', Boolean],
  ['copyFormat', String],
  ['copyFormats', Object],
  ['showPasteButton', Boolean],
  ['pasteShortcut', Boolean],
  ['clipboardReadPermission', String],
  ['updateMode', String],
  ['debounceMs', Number],
  ['displayPrecision', Number],
  ['allowExpressions', Boolean],
  ['locale', String],
  ['numberFormat', Object],
  ['gamut', String],
  ['gamutMapping', String],
  ['preserveOriginalInput', Boolean],
  ['parsers', Object],
  ['formatters', Object],
  ['hexHashPrefix', Boolean],
  ['hexShorthandOutput', Boolean],
  ['forceAlphaHex', Boolean],
] as const)
  WarColorPicker.createProperty(name, {
    type,
    attribute:
      type === Object
        ? false
        : name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
  });
Object.defineProperty(WarColorPicker.prototype, 'parseColor', {
  value(this: FieldsHost, text: string) {
    const r = readText(this, text);
    return 'color' in r ? r : undefined;
  },
});
Object.defineProperties(WarColorPicker.prototype, {
  registerParser: {
    value(this: FieldsHost, plugin: WarColorPickerParserPlugin) {
      pluginsOf(this);
      registered.get(this)!.parsers.push(plugin);
      return () => {
        const list = registered.get(this)!.parsers;
        list.splice(list.indexOf(plugin) >>> 0, 1);
      };
    },
  },
  registerFormatter: {
    value(this: FieldsHost, plugin: WarColorPickerFormatterPlugin) {
      pluginsOf(this);
      registered.get(this)!.formatters.push(plugin);
      this.requestUpdate();
      return () => {
        const list = registered.get(this)!.formatters;
        list.splice(list.indexOf(plugin) >>> 0, 1);
        this.requestUpdate();
      };
    },
  },
  copy: {
    value(this: FieldsHost, format?: string) {
      return copyColor(this, format);
    },
  },
  paste: {
    value(this: FieldsHost) {
      return pasteColor(this);
    },
  },
});
Object.defineProperty(WarColorPicker.prototype, 'revert', {
  value(this: FieldsHost) {
    revertFields(this);
  },
});

features.fields = { render };
