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

/** Generic numeric field: draft handling, commit policy and accessible name. */
function numberField(
  host: FieldsHost,
  key: string,
  label: string,
  title: string,
  model: string,
  commit: (text: string) => void,
): TemplateResult {
  const { commitOn } = opts(host);
  const map = draftsOf(host),
    draft = map.get(key);
  if (draft && draft.base !== model) map.delete(key);
  const run = () => {
    const d = map.get(key);
    if (!d || host.disabled || host.readonly) return;
    map.delete(key);
    commit(d.text.trim());
    host.requestUpdate();
  };
  return html`<label
    >${label}<input
      data-f=${key}
      inputmode="decimal"
      autocomplete="off"
      aria-label=${title}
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
        if (e.key !== 'Enter') return;
        e.preventDefault();
        if (commitOn !== 'blur') run();
      }}
  /></label>`;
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
      numberField(
        host,
        c.key,
        labels === 'long' ? c.long : c.short,
        c.long,
        String(round(values[c.key]!)),
        (text) => {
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
      ),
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
  return numberField(
    host,
    'alpha',
    alphaFormat === 'decimal' ? 'A' : 'A %',
    'Opacity',
    alphaText(host),
    (text) => {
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
  );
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
  ['alphaFormat', String],
  ['commitOn', String],
] as const)
  WarColorPicker.createProperty(name, {
    type,
    attribute: name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
  });

features.fields = { render };
