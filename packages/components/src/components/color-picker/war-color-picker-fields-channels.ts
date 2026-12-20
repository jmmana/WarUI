import { type WarColorPickerFieldKind, type WarColorPickerFieldUnit, parseEntry, roundTo, toDisplay, INTERNAL_MAX, unitStep } from './fields-entry.js';
import type { FieldsHost } from './features.js';
import type { WarColorPickerColor } from './color.js';
import { type TemplateResult, html } from 'lit';
import { type WarColorPickerChannelModel, type Channel, colorFromChannels, channelValues, MODELS } from './war-color-picker-fields-models.js';
import { type Fail, check, rec, opt, decimalOf, precisionOf, showNumber, opts } from './war-color-picker-fields-internals.js';
import { apply } from './war-color-picker-fields-live.js';
import { field } from './war-color-picker-fields-input.js';

const channelKind = (
  model: WarColorPickerChannelModel,
  key: string,
): WarColorPickerFieldKind =>
  model === 'rgb' ? 'byte' : key === 'h' ? 'angle' : 'percent';

/** Enters a resolved channel value, emitting clamp, unit and channel events. */
function enterChannel(
  host: FieldsHost,
  model: WarColorPickerChannelModel,
  c: Channel,
  unit: WarColorPickerFieldUnit,
  resolved: ReturnType<typeof resolveChannelEntry>,
): Fail | undefined {
    const { fail, color, r } = resolved as {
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
}


/** Parses a typed entry into a fail or a new colour for one channel. */
function resolveChannelEntry(
  host: FieldsHost,
  model: WarColorPickerChannelModel,
  c: Channel,
  entry: string,
  kind: WarColorPickerFieldKind,
  unit: WarColorPickerFieldUnit,
  wrap: boolean,
) {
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
}


/** Renders one channel field of the active colour model. */
function renderChannelField(
  host: FieldsHost,
  model: WarColorPickerChannelModel,
  c: Channel,
  values: ReturnType<typeof channelValues>,
  long: boolean,
  hueUnit: string,
): TemplateResult {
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
  const resolve = (entry: string) =>
    resolveChannelEntry(host, model, c, entry, kind, unit, wrap);
  return field(host, {
    key: c.key,
    label: long ? c.long : c.short,
    title: c.long,
    model: showNumber(host, wrap && text >= max ? 0 : text, digits),
    numeric: { unit: unitStep(kind, unit), min: 0, max, wrap },
    preview: (entry) => resolve(entry).color,
    enter: (entry) =>
      enterChannel(host, model, c, unit, resolve(entry)),
  });
}


export function channelFields(host: FieldsHost): TemplateResult {
  const { model } = opts(host);
  const values = channelValues(host.color, model);
  const long = opt<string>(host, 'channelLabels', 'short') === 'long';
  const hueUnit = opt<string>(host, 'hueUnit', 'deg');
  return html`<div
    role="group"
    aria-label=${`${model.toUpperCase()} channels`}
    class="channels"
  >
    ${MODELS[model].map((c) =>
      renderChannelField(host, model, c, values, long, hueUnit),
    )}
  </div>`;
}


/** Parses a typed entry into a fail or a new colour with that alpha. */
function resolveAlphaEntry(
  host: FieldsHost,
  entry: string,
  unit: WarColorPickerFieldUnit,
) {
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
}


/** Enters a resolved alpha value, emitting clamp and channel events. */
function enterAlpha(
  host: FieldsHost,
  resolved: ReturnType<typeof resolveAlphaEntry>,
): Fail | undefined {
    const { fail, color, r } = resolved as {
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
}


export function alphaField(host: FieldsHost): TemplateResult {
  const { alphaFormat } = opts(host);
  const unit: WarColorPickerFieldUnit =
    alphaFormat === 'decimal' ? 'number' : 'percent';
  const max = unit === 'percent' ? 100 : 1;
  const resolve = (entry: string) => resolveAlphaEntry(host, entry, unit);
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
    enter: (entry) => enterAlpha(host, resolve(entry)),
  });
}
