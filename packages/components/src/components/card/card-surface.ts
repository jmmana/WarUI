import { css, unsafeCSS, type CSSResult } from 'lit';
import { clamp, enumOr, WAR_TONES, type WarTone } from '../../base/variants.js';

export const VARIANTS = ['filled', 'outlined', 'soft', 'elevated'] as const;
export const APPEARANCES = ['filled', 'outlined', 'soft'] as const;
export const LIGHTS = [
  'top',
  'bottom',
  'start',
  'end',
  'top-start',
  'top-end',
] as const;
export const ACCENT_POSITIONS = ['start', 'end', 'top', 'bottom'] as const;
export const MAX_ELEVATION = 5;
const NAMED_LEVELS: Readonly<Record<string, number>> = {
  none: 0,
  flat: 0,
  low: 1,
  medium: 3,
  high: 5,
};
const RADIUS_TOKENS = ['none', 'sm', 'md', 'lg', 'xl', 'full'] as const;
const LENGTH = /^(0|\d*\.?\d+(px|rem|em|%|ch|vw|vh))$/;

/** Elevation level 0-5 from a number or a name (none, low, medium, high); `fallback` when unusable. */
export function levelOf(value: unknown, fallback: number): number {
  if (typeof value === 'string') {
    const named = NAMED_LEVELS[value.trim().toLowerCase()];
    if (named !== undefined) return named;
    if (value.trim() === '') return fallback;
  }
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? clamp(Math.round(n), 0, MAX_ELEVATION) : fallback;
}

/** CSS corner radius from a token name or a non-negative length; undefined when unusable. */
export function radiusOf(value: string): string | undefined {
  const text = value.trim().toLowerCase();
  if ((RADIUS_TOKENS as readonly string[]).includes(text))
    return text === 'none' ? '0' : `var(--war-radius-${text})`;
  return LENGTH.test(text) ? text : undefined;
}

/** Blur radius as a safe CSS length (a bare number means px); undefined when unusable. */
export function blurOf(value: unknown): string | undefined {
  const text =
    typeof value === 'string' || typeof value === 'number'
      ? String(value).trim()
      : '';
  if (/^\d*\.?\d+$/.test(text)) return `${text}px`;
  return /^\d*\.?\d+(px|rem|em)$/.test(text) ? text : undefined;
}

/** Tone name, or '' when `value` is not one of the shared tones. */
export function toneOf(value: unknown): WarTone | '' {
  return enumOr(value, WAR_TONES, '');
}

const levels = Array.from({ length: MAX_ELEVATION + 1 }, (_, i) => i);
const shadow = (n: number): string =>
  n === 0
    ? 'none'
    : `var(--war-card-shadow-${n}, calc(var(--_lx) * ${n}px) calc(var(--_ly) * ${n}px) ${n * 4}px color-mix(in oklab, var(--war-color-on-surface) 22%, transparent))`;
const elevationRules = unsafeCSS(
  levels
    .map(
      (n) => `
      article { --_s${n}: ${shadow(n)}; }
      article[data-elevation='${n}'] { box-shadow: var(--_s${n}); }
      :host(:is([interactive], [selectable], [href]):not([disabled])) article[data-hover-elevation='${n}']:hover { box-shadow: var(--_s${n}); }
      :host(:is([interactive], [selectable], [href]):not([disabled]):focus-within) article[data-focus-elevation='${n}'] { box-shadow: var(--_s${n}); }`,
    )
    .join('\n'),
);
const printTokens = `background: var(--war-card-print-background, var(--war-color-surface)) !important; color: var(--war-card-print-foreground, var(--war-color-on-surface)) !important; border-width: var(--war-card-print-border-width, 1px) !important; border-color: var(--war-card-print-border-color, currentColor) !important;`;
const printBody = `box-shadow: none !important; backdrop-filter: none !important; background-image: none !important; background: var(--war-color-surface) !important; color: var(--war-color-on-surface) !important; border: 1px solid currentColor !important;`;

/** Surface treatment: variants, elevation, accent, selection, glass, gradient and print. */
export const surfaceStyles: CSSResult = css`
  article {
    --_dx: 0;
    --_dy: 1;
    --_dir: 1;
    --_lx: calc(var(--_dx) * var(--_dir));
    --_ly: var(--_dy);
    transition:
      box-shadow var(--war-card-duration, 0.15s) var(--war-card-easing, ease),
      background-color var(--war-card-duration, 0.15s)
        var(--war-card-easing, ease),
      border-color var(--war-card-duration, 0.15s) var(--war-card-easing, ease);
  }
  :host(:dir(rtl)) article {
    --_dir: -1;
  }
  article[data-light='bottom'] {
    --_dy: -1;
  }
  article[data-light='start'] {
    --_dx: 1;
    --_dy: 0;
  }
  article[data-light='end'] {
    --_dx: -1;
    --_dy: 0;
  }
  article[data-light='top-start'] {
    --_dx: 1;
  }
  article[data-light='top-end'] {
    --_dx: -1;
  }
  ${elevationRules}
  article[data-variant='outlined'] {
    --_surface: transparent;
    border-color: var(--war-card-border-color, var(--war-color-border));
  }
  article[data-variant='soft'] {
    --_surface: var(--_tone, var(--war-color-primary-container));
    color: var(
      --war-card-foreground,
      var(--_on-tone, var(--war-color-on-primary-container))
    );
    border-color: var(--war-card-border-color, transparent);
  }
  article[data-variant='elevated'] {
    border-color: var(--war-card-border-color, transparent);
  }
  article[data-surface='glass'] {
    --_surface: color-mix(in oklab, var(--war-color-surface) 60%, transparent);
    backdrop-filter: blur(var(--_blur, 12px));
  }
  @supports not (backdrop-filter: blur(1px)) {
    article[data-surface='glass'] {
      --_surface: var(--war-color-surface);
    }
  }
  article[data-gradient] {
    background-image: linear-gradient(
      135deg,
      var(--war-color-surface),
      var(--_tone, var(--war-color-primary-container))
    );
  }
  article[data-accent]::before {
    content: '';
    position: absolute;
    z-index: 1;
    pointer-events: none;
    background: var(--war-card-accent-color, var(--_accent));
    inset-block: 0;
    inset-inline-start: 0;
    inline-size: var(--war-card-accent-width, 4px);
  }
  article[data-accent-position='end']::before {
    inset-inline: auto 0;
  }
  article[data-accent-position='top']::before,
  article[data-accent-position='bottom']::before {
    inset-block: 0 auto;
    inset-inline: 0;
    inline-size: auto;
    block-size: var(--war-card-accent-width, 4px);
  }
  article[data-accent-position='bottom']::before {
    inset-block: auto 0;
  }
  article[data-selected]::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    border: 2px solid var(--war-card-selected-color, var(--war-color-primary));
    border-radius: inherit;
  }
  article[data-selected] {
    --_surface: color-mix(
      in oklab,
      var(--war-color-primary-container) 40%,
      var(--war-color-surface)
    );
  }
  :host(:is([interactive], [selectable], [href]):not([disabled])) {
    cursor: pointer;
  }
  :host(:focus-visible),
  :host([focus-ring='always']:focus) {
    outline: var(--war-card-focus-ring-width, 2px) solid
      var(--war-card-focus-ring-color, var(--war-color-focus-ring));
    outline-offset: var(--war-card-focus-ring-offset, 2px);
  }
  @supports not selector(:focus-visible) {
    :host(:focus) {
      outline: var(--war-card-focus-ring-width, 2px) solid
        var(--war-card-focus-ring-color, var(--war-color-focus-ring));
      outline-offset: var(--war-card-focus-ring-offset, 2px);
    }
  }
  @media (hover: hover) {
    :host(:is([interactive], [selectable], [href]):not([disabled])) article:hover {
      background-color: color-mix(
        in oklab,
        var(--war-card-background, var(--_surface, var(--war-color-surface))),
        var(--war-color-on-surface) 6%
      );
    }
  }
  :host(:is([interactive], [selectable], [href]):not([disabled])) article:active {
    background-color: color-mix(
      in oklab,
      var(--war-card-background, var(--_surface, var(--war-color-surface))),
      var(--war-color-on-surface) 12%
    );
  }
  :host([disabled]) {
    cursor: default;
    -webkit-user-select: text;
    user-select: text;
  }
  :host([disabled]) article {
    opacity: 0.6;
  }
  @media (forced-colors: active) {
    article {
      background-image: none;
      forced-color-adjust: auto;
    }
  }
  @media print {
    :host(:not([print-variant='preserve'])) article {
      ${unsafeCSS(printBody)}
      ${unsafeCSS(printTokens)}
    }
  }
  :host([data-print-preview]:not([print-variant='preserve'])) article {
    ${unsafeCSS(printBody)}
    ${unsafeCSS(printTokens)}
  }
`;
