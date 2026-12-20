import { resolveStrings,type WarSpinnerI18n } from './spinner-i18n.js';
import type { WarSpinnerMode } from './spinner-reliability.js';
import { type WarSpinnerColor,type WarSpinnerVariant } from './war-spinner.js';

const htmlEscapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => htmlEscapes[char] ?? char);

export interface RenderSpinnerOptions {
  tag?: string;
  size?: string;
  variant?: WarSpinnerVariant;
  color?: WarSpinnerColor;
  mode?: WarSpinnerMode;
  label?: string;
  labelPlacement?: 'top' | 'bottom' | 'start' | 'end';
  spinning?: boolean;
  active?: boolean;
  determinate?: boolean;
  value?: number;
  min?: number;
  max?: number;
  decorative?: boolean;
  locale?: string;
  dir?: 'ltr' | 'rtl' | 'auto';
  i18n?: WarSpinnerI18n;
}

const SSR_SIZE_REM: Readonly<Record<string, string>> = {
  xs: '1rem',
  sm: '1.5rem',
  md: '2rem',
  lg: '3rem',
  xl: '4rem',
};

const SSR_STYLES = `
@media (prefers-reduced-motion: reduce) {
  :host(:not([data-keep-motion])) * { animation: none !important; transition: none !important; }
}
:host {
  position: relative;
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  box-sizing: border-box;
}
.ring {
  inline-size: var(--war-spinner-size, 2rem);
  block-size: var(--war-spinner-size, 2rem);
  aspect-ratio: 1;
  flex: none;
  overflow: visible;
  fill: none;
  transform: rotate(-90deg);
}
.unit {
  display: inline-flex;
  align-items: center;
  gap: var(--war-spinner-gap, var(--war-space-xs, 0.25rem));
  min-inline-size: 0;
}
.unit.top { flex-direction: column-reverse; }
.unit.bottom { flex-direction: column; }
.unit.start { flex-direction: row-reverse; }
.stage {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.sr-only {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  white-space: nowrap;
  clip-path: inset(50%);
}
.ring .track {
  stroke: var(--war-spinner-track, var(--war-spinner-track-color, var(--war-color-border-subtle)));
}
.ring .arc {
  stroke: currentColor;
  stroke-linecap: round;
}
`.trim();

/** Resolves every value the server render needs from the options. */
function resolveSsrView(options: RenderSpinnerOptions) {
  const safeTag =
    (options.tag ?? 'war-spinner').replace(/[^a-z0-9-]/gi, '') || 'war-spinner';
  const sizeKey = (options.size ?? 'md').trim();
  const preset = SSR_SIZE_REM[sizeKey];
  const sizeCss = preset ?? (/^\d+(?:\.\d+)?$/.test(sizeKey) ? `${sizeKey}px` : sizeKey);
  const variant = options.variant ?? 'primary';
  const mode = options.mode ?? 'inline';
  const spinning = options.spinning !== false;
  const active = options.active !== false;
  const determinate = Boolean(options.determinate);
  const locale = options.locale?.trim() || 'en';
  const strings = resolveStrings(locale, options.i18n);
  const rawLabel = options.label?.trim();
  const resolvedLabel =
    rawLabel && rawLabel !== 'Loading'
      ? rawLabel
      : determinate
        ? strings.progressLabel
        : strings.loadingLabel;
  const role = options.decorative
    ? undefined
    : determinate
      ? 'progressbar'
      : 'status';

  const min = Number.isFinite(options.min) ? (options.min as number) : 0;
  const maxRaw = Number.isFinite(options.max) ? (options.max as number) : 100;
  const max = maxRaw > min ? maxRaw : min + 100;
  const clampedVal = Number.isFinite(options.value)
    ? Math.min(max, Math.max(min, options.value as number))
    : min;
  const fraction = determinate ? (clampedVal - min) / (max - min) : undefined;
  const percent = fraction !== undefined ? Math.round(fraction * 100) : undefined;
  const arc = fraction !== undefined ? Number((fraction * 100).toFixed(4)) : 25;
  return { safeTag, sizeKey, sizeCss, variant, mode, spinning, active, determinate, locale, strings, rawLabel, resolvedLabel, role, min, max, clampedVal, percent, arc };
}

/** Builds the host attribute string for the server render. */
function buildSsrHostAttrs(options: RenderSpinnerOptions, view: ReturnType<typeof resolveSsrView>): string {
  const { sizeKey, variant, mode, spinning, active, determinate, locale, strings, resolvedLabel, role, min, max, clampedVal, percent } = view;
  return [
    ` size="${escapeHtml(sizeKey)}"`,
    ` variant="${escapeHtml(variant)}"`,
    options.color ? ` color="${escapeHtml(options.color)}"` : '',
    ` mode="${escapeHtml(mode)}"`,
    spinning ? ' spinning' : ' spinning="false"',
    active ? ' active' : ' active="false"',
    determinate ? ' determinate' : '',
    options.value !== undefined ? ` value="${String(options.value)}"` : '',
    options.locale ? ` locale="${escapeHtml(locale)}"` : '',
    options.dir ? ` dir="${escapeHtml(options.dir)}"` : '',
    options.decorative
      ? ' aria-hidden="true"'
      : [
          role ? ` role="${role}"` : '',
          ` aria-label="${escapeHtml(resolvedLabel)}"`,
          ` aria-busy="${String(active)}"`,
          determinate && percent !== undefined
            ? ` aria-valuemin="${String(min)}" aria-valuemax="${String(max)}" aria-valuenow="${String(clampedVal)}" aria-valuetext="${escapeHtml(strings.progressValueText.replace('{value}', `${percent}%`))}"`
            : '',
        ].join(''),
  ].join('');
}

/**
 * Deterministic Zero-CLS Server-Side Rendering markup with Declarative Shadow DOM
 * (`<template shadowrootmode="open">`). Safe to run in Node.js, Deno, and Edge workers
 * with zero runtime DOM references.
 */
export function renderSpinnerToString(
  options: RenderSpinnerOptions = {},
): string {
  const view = resolveSsrView(options);
  const { safeTag, sizeKey, sizeCss, determinate, resolvedLabel, rawLabel, arc } = view;
  const hostAttrs = buildSsrHostAttrs(options, view);

  const dasharray = `${arc} 100`;
  const placement = options.labelPlacement;
  const labelNode =
    placement && rawLabel
      ? `<span part="label" class="label">${escapeHtml(resolvedLabel)}</span>`
      : !determinate
        ? `<span part="label" class="sr-only">${escapeHtml(resolvedLabel)}</span>`
        : '';

  return `<${safeTag}${hostAttrs}><template shadowrootmode="open"><style>${SSR_STYLES}</style><span class="${`unit ${placement ?? ''}`.trim()}"><span part="base" class="stage" style="--war-spinner-size:${escapeHtml(sizeCss)}"><svg part="ring indicator" class="${determinate ? 'ring' : 'ring turning'}" style="inline-size:${escapeHtml(sizeCss)};block-size:${escapeHtml(sizeCss)};stroke-width:8" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle class="track" part="track" cx="50" cy="50" r="44"></circle><circle part="progress-arc" class="arc" cx="50" cy="50" r="44" pathLength="100" style="stroke-dasharray:${dasharray}"></circle></svg></span>${labelNode}</span></template></${safeTag}>`;
}

/** Alias of `renderSpinnerToString` matching the `renderToString()` SSR API convention. */
export const renderToString = renderSpinnerToString;

/** Alias of `renderSpinnerToString` matching `renderChipHtml()` conventions. */
export const renderSpinnerHtml = renderSpinnerToString;
