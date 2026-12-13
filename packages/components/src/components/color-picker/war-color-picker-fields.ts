import { html, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { WarColorPicker } from './war-color-picker.js';
import { features, type FieldsHost } from './features.js';
import type { WarColorPickerColor } from './color.js';
import type { WarColorPickerFormatOptions } from './formats.js';
import { tolerantParse } from './fields-parse.js';
import {
  DEFAULT_MESSAGES,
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
const CSS = `.fields{display:flex;flex-wrap:wrap;gap:6px;align-items:end}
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
  if (!map) drafts.set(host, (map = new Map()));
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
  if (!map) problems.set(host, (map = new Map()));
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
    return message ? { reason: 'custom', message: String(message) } : undefined;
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
  /** Numeric fields only: step size, bounds and wrapping in display units. */
  numeric?: { unit: number; min: number; max: number; wrap: boolean };
}
const timers = new WeakMap<FieldsHost, number[]>();
const stopRepeat = (host: FieldsHost) => {
  for (const t of timers.get(host) ?? []) clearTimeout(t);
  timers.delete(host);
};

/** One editable field: draft handling, commit policy, steppers, keys, scrubbing and messages. */
function field(host: FieldsHost, spec: Spec): TemplateResult {
  const { key, model, numeric } = spec;
  const { commitOn } = opts(host);
  const map = draftsOf(host),
    bad = problemsOf(host);
  const draft = map.get(key);
  if (draft && draft.base !== model) map.delete(key);
  let problem = bad.get(key);
  if (problem && problem.base !== model)
    (bad.delete(key), (problem = undefined));
  const show = Boolean(opt(host, 'showValidation', false)) && problem;
  const run = () => {
    const d = map.get(key);
    if (!d || host.disabled || host.readonly) return;
    map.delete(key);
    const fail = spec.enter(d.text.trim());
    if (fail) report(host, key, d.text, fail, model);
    else bad.delete(key);
    host.requestUpdate();
  };
  const step = (direction: number, scale: number) => {
    if (!numeric || host.disabled || host.readonly) return;
    const current = Number(map.get(key)?.text ?? model);
    if (!Number.isFinite(current)) return;
    let next =
      current + direction * scale * num(host, 'step', 1) * numeric.unit;
    if (!numeric.wrap)
      next = Math.min(numeric.max, Math.max(numeric.min, next));
    map.delete(key);
    const fail = spec.enter(String(roundTo(next, 4)));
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
    const start = Number(map.get(key)?.text ?? model);
    if (!Number.isFinite(start)) return;
    const lock =
      Boolean(rec(host).pointerLock) && 'requestPointerLock' in label;
    if (lock) label.requestPointerLock();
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
      if (cancel) spec.enter(String(start));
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
      spec.enter(String(value));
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
        @input=${(e: Event) =>
          map.set(key, {
            text: (e.target as HTMLInputElement).value,
            base: model,
          })}
        @blur=${() => commitOn !== 'enter' && run()}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Enter') {
            if (!rec(host).submitOnEnter) e.preventDefault();
            if (commitOn !== 'blur') run();
            return;
          }
          if (e.key === 'Escape' && (map.has(key) || bad.has(key))) {
            e.preventDefault();
            e.stopPropagation();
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
  draftsOf(host).clear();
  problemsOf(host).clear();
  host.requestUpdate();
}

const HEX = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
function hexText(host: FieldsHost): string {
  const fo = rec(host).formatOptions as WarColorPickerFormatOptions | undefined;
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
/** Parses typed text: strict hex digits, or any supported format when tolerantParsing is on. */
export function readText(
  host: FieldsHost,
  text: string,
):
  | { color: WarColorPickerColor; format: string }
  | { reason: WarColorPickerEntryReason } {
  if (rec(host).tolerantParsing) {
    const fo = rec(host).formatOptions as
      WarColorPickerFormatOptions | undefined;
    const r = tolerantParse(
      text,
      (t) => features.format?.parse(t, fo ?? {}) ?? legacyParse(host, t),
      opt<string[] | undefined>(host, 'acceptFormats', undefined),
    );
    if (!r.color) return { reason: r.reason ?? 'invalid-hex' };
    const color = host.parseAny(r.color);
    if (!color) return { reason: 'invalid-hex' };
    host.event('parse', { input: text, format: r.format, color });
    return { color, format: r.format! };
  }
  const match = HEX.exec(text);
  const color = match ? host.parseAny(`#${match[1]}`) : undefined;
  return color ? { color, format: 'hex' } : { reason: 'invalid-hex' };
}
const legacyParse = (host: FieldsHost, text: string) => {
  const color = host.parseAny(text);
  return color
    ? { color, meta: { format: 'hex' as const, clamped: [], missing: [] } }
    : undefined;
};
function hexField(host: FieldsHost): TemplateResult {
  const label = opt(host, 'hexFieldLabel', 'Hex color');
  return field(host, {
    key: 'hex',
    label,
    title: label,
    model: hexText(host),
    enter(text) {
      const parsed = readText(host, text);
      if ('reason' in parsed) return { reason: parsed.reason };
      const fail = check(host, parsed.color, 'hex');
      if (fail) return fail;
      const before = hexText(host);
      host.setColor(parsed.color);
      const value = hexText(host);
      host.event('hexCommit', { value, changed: before !== value });
      return undefined;
    },
  });
}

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
      const text = roundTo(
        toDisplay(values[c.key]!, kind, unit),
        unit === 'rad' || unit === 'turn' ? 4 : 2,
      );
      return field(host, {
        key: c.key,
        label: long ? c.long : c.short,
        title: c.long,
        model: String(wrap && text >= max ? 0 : text),
        numeric: { unit: unitStep(kind, unit), min: 0, max, wrap },
        enter(entry) {
          const r = parseEntry(entry, {
            kind,
            unit,
            allowSuffix: Boolean(rec(host).allowUnitSuffix),
            outOfRange: opt(host, 'outOfRange', 'clamp'),
            wrap,
          });
          if (r.reason) return { reason: r.reason };
          const next = {
            ...channelValues(host.color, model),
            [c.key]: r.value!,
          };
          const color = colorFromChannels(
            next,
            model,
            host.color.h,
            host.color.a,
          );
          const fail = check(host, color, c.key);
          if (fail) return fail;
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
          host.setColor(color);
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
  return field(host, {
    key: 'alpha',
    label: alphaFormat === 'decimal' ? 'A' : 'A %',
    title: 'Opacity',
    model: String(roundTo(toDisplay(host.color.a, 'unit', unit))),
    numeric: {
      unit: unitStep('unit', unit) * (unit === 'percent' ? 100 : 1),
      min: 0,
      max,
      wrap: false,
    },
    enter(entry) {
      const r = parseEntry(entry, {
        kind: 'unit',
        unit,
        allowSuffix: Boolean(rec(host).allowUnitSuffix),
        outOfRange: opt(host, 'outOfRange', 'clamp'),
        wrap: false,
      });
      if (r.reason) return { reason: r.reason };
      const color = { ...host.color, a: r.value! };
      const fail = check(host, color, 'alpha');
      if (fail) return fail;
      if (r.clamped)
        host.event('clamp', {
          field: 'alpha',
          original: r.clamped.from,
          clamped: r.clamped.to,
        });
      host.setColor(color);
      host.event('channelChange', {
        channel: 'alpha',
        value: r.value,
        model: 'alpha',
      });
      return undefined;
    },
  });
}

function render(host: FieldsHost): TemplateResult | undefined {
  const h = rec(host);
  const parts = [
    h.showHexField ? hexField(host) : nothing,
    h.showChannelFields ? channelFields(host) : nothing,
    h.showAlpha && h.showChannelFields ? alphaField(host) : nothing,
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
Object.defineProperty(WarColorPicker.prototype, 'revert', {
  value(this: FieldsHost) {
    revertFields(this);
  },
});

features.fields = { render };
