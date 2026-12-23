import type { WarSliderValueType, WarSliderNotation, WarSliderDensity, WarSliderOrientation } from './slider-option-types.js';
import { snapAndClamp, resolvePrecision } from './slider-value-scale.js';
import { formatSliderValue } from './slider-value-format.js';

export interface WarSliderSsrOptions {
  id?: string;
  name?: string;
  label?: string;
  value?: number | string;
  defaultValue?: number | string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  locale?: string;
  timeZone?: string;
  type?: WarSliderValueType;
  currency?: string;
  notation?: WarSliderNotation;
  disabled?: boolean;
  readOnly?: boolean;
  selected?: boolean;
  loading?: boolean;
  empty?: boolean;
  theme?: 'light' | 'dark' | 'auto' | 'high-contrast';
  density?: WarSliderDensity;
  orientation?: WarSliderOrientation;
  reverse?: boolean;
}


export interface WarSliderSsrState {
  value: number | null;
  min: number | null;
  max: number | null;
  step: number | null;
  locale?: string | null;
  timeZone?: string | null;
}


function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}


/**
 * Renders server-safe static `<war-slider>` HTML with an accessible static
 * fallback slider inside so SSR pages work with zero browser APIs and hydrate
 * smoothly without value jumps.
 */
export function renderSliderSsrMarkup(
  options: WarSliderSsrOptions = {},
): string {
  const { max, min, clamped, step } = resolveSsrBounds(options);
  const pct = max === min ? 0 : ((clamped - min) / (max - min)) * 100;
  const label = options.label ?? 'Slider';
  const unit = options.unit ?? '';
  const locale = options.locale ?? '';
  const timeZone = options.timeZone ?? '';
  const valueType = options.type ?? 'number';
  const valueText = formatSsrValueText(locale, timeZone, options, valueType, step, min, clamped, max, unit);
  const orientation = options.orientation === 'vertical' ? 'vertical' : 'horizontal';

  const attrs: string[] = buildSsrAttributes(clamped, min, max, step, options, locale, timeZone, valueType, orientation);

  return [
    `<war-slider ${attrs.join(' ')}>`,
    `<div class="war-slider-ssr" data-ssr-fallback role="group" aria-label="${escapeHtmlAttr(label)}">`,
    `<div class="war-slider-ssr-header"><span>${escapeHtmlAttr(label)}</span><span>${escapeHtmlAttr(valueText)}</span></div>`,
    `<div class="war-slider-ssr-track" role="slider" tabindex="${options.disabled ? '-1' : '0'}" aria-label="${escapeHtmlAttr(label)}" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${clamped}" aria-valuetext="${escapeHtmlAttr(valueText)}" aria-orientation="${orientation}"${options.disabled ? ' aria-disabled="true"' : ''}${options.readOnly ? ' aria-readonly="true"' : ''}>`,
    `<span class="war-slider-ssr-fill" style="width:${pct.toFixed(4)}%"></span>`,
    `<span class="war-slider-ssr-thumb" style="left:${pct.toFixed(4)}%"></span>`,
    `</div>`,
    `</div>`,
    `</war-slider>`,
  ].join('');
}


/** Resolves the clamped value, range and step of the server-rendered slider. */
function resolveSsrBounds(options: WarSliderSsrOptions) {
  const min = typeof options.min === 'number' && Number.isFinite(options.min)
    ? options.min
    : 0;
  const max = typeof options.max === 'number' && Number.isFinite(options.max) && options.max > min
    ? options.max
    : 100;
  const step = typeof options.step === 'number' && Number.isFinite(options.step) && options.step > 0
    ? options.step
    : 1;
  const rawCandidate = options.value !== undefined
    ? Number(options.value)
    : options.defaultValue !== undefined
      ? Number(options.defaultValue)
      : min;
  const clamped = snapAndClamp(
    Number.isFinite(rawCandidate) ? rawCandidate : min,
    min,
    max,
    step,
    resolvePrecision(null, step, min, 'number')
  ).value;
  return { max, min, clamped, step };
}

/** Formats the visible value text of the server-rendered slider. */
function formatSsrValueText(locale: string, timeZone: string, options: WarSliderSsrOptions, valueType: WarSliderValueType, step: number, min: number, clamped: number, max: number, unit: string) {
  const useIntlFormat = Boolean(
    locale ||
    timeZone ||
    options.currency ||
    valueType !== 'number' ||
    (options.notation && options.notation !== 'standard')
  );
  const precision = resolvePrecision(null, step, min, valueType);
  const valueText = options.empty
    ? ''
    : useIntlFormat
      ? formatSliderValue({
        rawValue: clamped,
        min,
        max,
        type: valueType,
        displayAs: 'value',
        relativeBase: min,
        precision,
        locale: locale || 'en-US',
        timeZone: timeZone || 'UTC',
        format: null,
        unit,
        currency: options.currency ?? '',
        notation: options.notation ?? 'standard',
        stops: [],
      })
      : `${clamped}${unit}`;
  return valueText;
}

/** Builds the attribute list of the server-rendered slider element. */
function buildSsrAttributes(clamped: number, min: number, max: number, step: number, options: WarSliderSsrOptions, locale: string, timeZone: string, valueType: WarSliderValueType, orientation: string) {
  const attrs: string[] = [
    `ssr`,
    `value="${escapeHtmlAttr(String(clamped))}"`,
    `min="${escapeHtmlAttr(String(min))}"`,
    `max="${escapeHtmlAttr(String(max))}"`,
    `step="${escapeHtmlAttr(String(step))}"`,
    `data-ssr-value="${escapeHtmlAttr(String(clamped))}"`,
    `data-ssr-min="${escapeHtmlAttr(String(min))}"`,
    `data-ssr-max="${escapeHtmlAttr(String(max))}"`,
    `data-ssr-step="${escapeHtmlAttr(String(step))}"`,
  ];
  if (options.id) attrs.push(`id="${escapeHtmlAttr(options.id)}"`);
  if (options.name) attrs.push(`name="${escapeHtmlAttr(options.name)}"`);
  if (options.label) attrs.push(`label="${escapeHtmlAttr(options.label)}"`);
  if (options.defaultValue !== undefined) {
    attrs.push(`default-value="${escapeHtmlAttr(String(options.defaultValue))}"`);
  }
  if (options.unit) attrs.push(`unit="${escapeHtmlAttr(options.unit)}"`);
  if (locale) {
    attrs.push(`locale="${escapeHtmlAttr(locale)}"`);
    attrs.push(`data-ssr-locale="${escapeHtmlAttr(locale)}"`);
  }
  if (timeZone) {
    attrs.push(`time-zone="${escapeHtmlAttr(timeZone)}"`);
    attrs.push(`data-ssr-timezone="${escapeHtmlAttr(timeZone)}"`);
  }
  if (valueType !== 'number') {
    attrs.push(`type="${escapeHtmlAttr(valueType)}"`);
  }
  if (options.currency) {
    attrs.push(`currency="${escapeHtmlAttr(options.currency)}"`);
  }
  if (options.notation && options.notation !== 'standard') {
    attrs.push(`notation="${escapeHtmlAttr(options.notation)}"`);
  }
  if (options.empty) attrs.push('data-ssr-empty="true"');
  if (options.disabled) attrs.push('disabled');
  if (options.readOnly) attrs.push('readonly');
  if (options.selected) attrs.push('selected');
  if (options.loading) attrs.push('loading');
  pushSsrStateAttributes(options, attrs);
  if (orientation === 'vertical') attrs.push('orientation="vertical"');
  if (options.reverse) attrs.push('reverse');
  return attrs;
}

/** Appends the theme, density and state attributes. */
function pushSsrStateAttributes(options: WarSliderSsrOptions, attrs: string[]) {
  if (options.theme && options.theme !== 'auto') {
    attrs.push(`theme="${escapeHtmlAttr(options.theme)}"`);
    attrs.push(`data-war-theme="${escapeHtmlAttr(options.theme)}"`);
  }
  if (options.density && options.density !== 'default') {
    attrs.push(`density="${escapeHtmlAttr(options.density)}"`);
    attrs.push(`data-density="${escapeHtmlAttr(options.density)}"`);
  }
  const ssrStates: string[] = [];
  if (options.selected) ssrStates.push('selected');
  if (options.disabled) ssrStates.push('disabled');
  if (options.loading) ssrStates.push('loading');
  if (options.empty) ssrStates.push('empty');
  if (options.readOnly) ssrStates.push('readonly');
  if (ssrStates.length > 0) {
    attrs.push(`data-state="${escapeHtmlAttr(ssrStates.join(' '))}"`);
  }
}

/** Extracts serialized SSR bounds and value from a pre-rendered host element. */
export function extractSliderSsrState(el: {
  getAttribute(name: string): string | null;
}): WarSliderSsrState | null {
  const rawVal = el.getAttribute('data-ssr-value') ?? el.getAttribute('value');
  const rawMin = el.getAttribute('data-ssr-min') ?? el.getAttribute('min');
  const rawMax = el.getAttribute('data-ssr-max') ?? el.getAttribute('max');
  const rawStep = el.getAttribute('data-ssr-step') ?? el.getAttribute('step');
  const rawLocale = el.getAttribute('data-ssr-locale') ?? el.getAttribute('locale');
  const rawTimeZone =
    el.getAttribute('data-ssr-timezone') ?? el.getAttribute('time-zone');
  const toNum = (s: string | null): number | null => {
    if (s === null || s.trim() === '') return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  };
  const state: WarSliderSsrState = {
    value: toNum(rawVal),
    min: toNum(rawMin),
    max: toNum(rawMax),
    step: toNum(rawStep),
  };
  if (rawLocale && rawLocale.trim() !== '') {
    state.locale = rawLocale.trim();
  }
  if (rawTimeZone && rawTimeZone.trim() !== '') {
    state.timeZone = rawTimeZone.trim();
  }
  if (
    state.value === null &&
    state.min === null &&
    state.max === null &&
    state.step === null &&
    !state.locale &&
    !state.timeZone
  ) {
    return null;
  }
  return state;
}
