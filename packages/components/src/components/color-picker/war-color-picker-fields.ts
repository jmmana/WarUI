import { html, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { WarColorPicker } from './war-color-picker.js';
import { features, type FieldsHost } from './features.js';
import type { WarColorPickerColor } from './color.js';

export type WarColorPickerChannelModel = 'rgb' | 'hsl' | 'hsv';
export type WarColorPickerCommitOn = 'enter' | 'blur' | 'enter+blur';
export type WarColorPickerAlphaFormat = 'percent' | 'decimal';

interface Channel {
  key: string;
  short: string;
  long: string;
  max: number;
}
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
const round = (n: number) => Math.round(n * 100) / 100;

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

interface Opts {
  model: WarColorPickerChannelModel;
  commitOn: WarColorPickerCommitOn;
  alphaFormat: WarColorPickerAlphaFormat;
}
const opts = (host: FieldsHost): Opts => {
  const h = host as unknown as Partial<Opts> & Record<string, unknown>;
  return {
    model: (h.channelModel as WarColorPickerChannelModel) ?? 'rgb',
    commitOn: (h.commitOn as WarColorPickerCommitOn) ?? 'enter+blur',
    alphaFormat: (h.alphaFormat as WarColorPickerAlphaFormat) ?? 'percent',
  };
};

function commitHex(host: FieldsHost, key: string): void {
  const map = draftsOf(host),
    draft = map.get(key);
  if (!draft || host.disabled || host.readonly) return;
  const text = draft.text.trim();
  const parsed = host.parseAny(text);
  map.delete(key);
  if (!parsed) {
    host.event('invalidInput', { value: text, field: key });
    host.requestUpdate();
    return;
  }
  const before = host.formatAs('hex');
  host.setColor(parsed);
  host.event('hexCommit', {
    value: host.formatAs('hex'),
    changed: before !== host.formatAs('hex'),
  });
  host.requestUpdate();
}

function hexField(host: FieldsHost): TemplateResult {
  const h = host as unknown as Record<string, unknown>;
  const { commitOn } = opts(host);
  const model = host.formatAs('hex');
  const map = draftsOf(host),
    draft = map.get('hex');
  if (draft && draft.base !== model) map.delete('hex');
  return html`<label
    >${(h.hexFieldLabel as string) ?? 'Hex'}<input
      data-f="hex"
      autocomplete="off"
      spellcheck="false"
      ?disabled=${host.disabled}
      ?readonly=${host.readonly}
      .value=${live(map.get('hex')?.text ?? model)}
      @input=${(e: Event) =>
        map.set('hex', {
          text: (e.target as HTMLInputElement).value,
          base: model,
        })}
      @blur=${() => commitOn !== 'enter' && commitHex(host, 'hex')}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key !== 'Enter') return;
        if (!h.submitOnEnter) e.preventDefault();
        if (commitOn !== 'blur') commitHex(host, 'hex');
      }}
  /></label>`;
}

interface Spec {
  key: string;
  label: string;
  title: string;
  model: string;
  min: number;
  max: number;
  /** Base step of the field (decimal alpha uses 0.01). */
  unit: number;
  commit: (text: string) => void;
}
const num = (host: FieldsHost, name: string, fallback: number) => {
  const v = (host as unknown as Record<string, unknown>)[name];
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
};
const timers = new WeakMap<FieldsHost, number[]>();
const stopRepeat = (host: FieldsHost) => {
  for (const t of timers.get(host) ?? []) clearTimeout(t);
  timers.delete(host);
};

/** Generic numeric field: draft handling, commit policy, steppers and keys. */
function numberField(host: FieldsHost, spec: Spec): TemplateResult {
  const { key, model } = spec;
  const { commitOn } = opts(host);
  const map = draftsOf(host),
    draft = map.get(key);
  if (draft && draft.base !== model) map.delete(key);
  const run = () => {
    const d = map.get(key);
    if (!d || host.disabled || host.readonly) return;
    map.delete(key);
    spec.commit(d.text.trim());
    host.requestUpdate();
  };
  const step = (direction: number, scale: number) => {
    if (host.disabled || host.readonly) return;
    const current = Number(map.get(key)?.text ?? model);
    if (!Number.isFinite(current)) return;
    const delta = direction * scale * num(host, 'step', 1) * spec.unit;
    map.delete(key);
    spec.commit(String(Math.round((current + delta) * 1e4) / 1e4));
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
  const h = host as unknown as Record<string, unknown>;
  const scrub = (e: PointerEvent) => {
    const label = e.currentTarget as HTMLElement;
    if (e.button !== 0 || host.disabled || host.readonly) return;
    e.preventDefault();
    const start = Number(map.get(key)?.text ?? model);
    if (!Number.isFinite(start)) return;
    const lock = Boolean(h.pointerLock) && 'requestPointerLock' in label;
    if (lock) label.requestPointerLock();
    else label.setPointerCapture?.(e.pointerId);
    let moved = 0,
      last = start;
    const detail = (value: number) => ({ channel: key, value, start });
    host.event('scrubStart', detail(start));
    const finish = (cancel: boolean) => {
      label.removeEventListener('pointermove', move);
      label.removeEventListener('pointerup', up);
      label.removeEventListener('pointercancel', cancel_);
      label.ownerDocument.removeEventListener('keydown', esc, true);
      if (lock && label.ownerDocument.pointerLockElement === label)
        label.ownerDocument.exitPointerLock();
      if (cancel) spec.commit(String(start));
      host.event('scrubEnd', {
        ...detail(cancel ? start : last),
        cancelled: cancel,
      });
      host.requestUpdate();
    };
    const move = (m: PointerEvent) => {
      moved += lock ? m.movementX : m.clientX - e.clientX - moved;
      const value =
        Math.round(
          (start + moved * num(host, 'scrubSensitivity', 1) * spec.unit) * 1e4,
        ) / 1e4;
      const clamped = Math.min(spec.max, Math.max(spec.min, value));
      if (clamped === last) return;
      last = clamped;
      spec.commit(String(clamped));
      host.event('scrub', detail(clamped));
      host.requestUpdate();
    };
    const up = () => finish(false);
    const cancel_ = () => finish(true);
    const esc = (k: KeyboardEvent) => {
      if (k.key === 'Escape') {
        k.stopPropagation();
        finish(true);
      }
    };
    label.addEventListener('pointermove', move);
    label.addEventListener('pointerup', up);
    label.addEventListener('pointercancel', cancel_);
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
  return html`<label
      ><span
        class=${h.scrubbable ? 'scrub' : ''}
        @pointerdown=${h.scrubbable ? scrub : nothing}
        >${spec.label}</span
      ><input
        data-f=${key}
        inputmode="decimal"
        autocomplete="off"
        aria-label=${spec.title}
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
            e.preventDefault();
            if (commitOn !== 'blur') run();
            return;
          }
          const dir =
            e.key === 'ArrowUp' || e.key === 'PageUp'
              ? 1
              : e.key === 'ArrowDown' || e.key === 'PageDown'
                ? -1
                : 0;
          if (!dir) return;
          e.preventDefault();
          const page = e.key.startsWith('Page');
          step(
            dir,
            page
              ? num(host, 'pageStep', 10)
              : e.shiftKey
                ? num(host, 'shiftStepMultiplier', 10)
                : e.altKey
                  ? num(host, 'altStepMultiplier', 0.1)
                  : 1,
          );
        }} /></label
    >${h.showSteppers ? html`${button(-1, 'Decrease')}${button(1, 'Increase')}` : nothing}`;
}

function channelFields(host: FieldsHost): TemplateResult {
  const h = host as unknown as Record<string, unknown>;
  const { model } = opts(host);
  const values = channelValues(host.color, model);
  const labels = (h.channelLabels as string) ?? 'short';
  return html`<div
    role="group"
    aria-label=${`${model.toUpperCase()} channels`}
    class="channels"
  >
    ${MODELS[model].map((c) =>
      numberField(host, {
        key: c.key,
        label: labels === 'long' ? c.long : c.short,
        title: c.long,
        model: String(round(values[c.key]!)),
        min: 0,
        max: c.max,
        unit: 1,
        commit: (text) => {
          const n = Number(text);
          if (text === '' || !Number.isFinite(n)) {
            host.event('invalidInput', { value: text, field: c.key });
            return;
          }
          const next = { ...values, [c.key]: Math.min(c.max, Math.max(0, n)) };
          host.setColor(
            colorFromChannels(next, model, host.color.h, host.color.a),
          );
          host.event('channelChange', {
            channel: c.key,
            value: next[c.key],
            model,
          });
        },
      }),
    )}
  </div>`;
}

const alphaText = (host: FieldsHost) => {
  const { alphaFormat } = opts(host);
  return String(
    alphaFormat === 'decimal' ? round(host.color.a) : round(host.color.a * 100),
  );
};
function alphaField(host: FieldsHost): TemplateResult {
  const { alphaFormat } = opts(host);
  return numberField(host, {
    key: 'alpha',
    label: alphaFormat === 'decimal' ? 'A' : 'A %',
    title: 'Opacity',
    model: alphaText(host),
    min: 0,
    max: alphaFormat === 'decimal' ? 1 : 100,
    unit: alphaFormat === 'decimal' ? 0.01 : 1,
    commit: (text) => {
      const n = Number(text.replace('%', ''));
      if (text === '' || !Number.isFinite(n)) {
        host.event('invalidInput', { value: text, field: 'alpha' });
        return;
      }
      const a = Math.min(
        1,
        Math.max(0, alphaFormat === 'decimal' ? n : n / 100),
      );
      host.setColor({ ...host.color, a });
      host.event('channelChange', {
        channel: 'alpha',
        value: a,
        model: 'alpha',
      });
    },
  });
}

function render(host: FieldsHost): TemplateResult | undefined {
  const h = host as unknown as Record<string, unknown>;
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
  ['commitOn', String],
] as const)
  WarColorPicker.createProperty(name, {
    type,
    attribute: name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
  });

features.fields = { render };
