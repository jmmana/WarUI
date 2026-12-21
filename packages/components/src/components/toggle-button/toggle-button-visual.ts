import { unsafeCSS, type CSSResult } from 'lit';

/** Visual variants of the pressed treatment. */
export const TOGGLE_VARIANTS = ['outlined', 'filled', 'ghost', 'soft'] as const;
/** Semantic colour presets. */
export const TOGGLE_COLORS = [
  'default',
  'primary',
  'success',
  'warning',
  'danger',
] as const;
/** Theme overrides. */
export const TOGGLE_THEMES = [
  'auto',
  'light',
  'dark',
  'high-contrast',
] as const;
/** Content alignment inside a full-width button. */
export const TOGGLE_ALIGNS = ['center', 'start', 'space-between'] as const;

/**
 * Returns `value` when it is one of `allowed`, otherwise `fallback`.
 * @exception sync-public-contract: called by the willUpdate lifecycle callback, which Lit runs before the first render.
 */
export function pickOne<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T | undefined,
): T | undefined {
  return typeof value === 'string' &&
    (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

/** Closest ancestor (crossing shadow roots) matching `selector`. @exception default-path */
export function closestAcross(
  start: Element,
  selector: string,
): Element | null {
  let node: Node | null = start;
  while (node) {
    if (node instanceof Element && node.matches(selector)) return node;
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return null;
}

/**
 * Resolves `auto` from `[data-theme]`, a `.dark` ancestor or the media query.
 * @exception sync-public-contract: exported function resolveTheme is public API; callers read its result at once.
 */
export function resolveTheme(el: Element): 'light' | 'dark' | 'high-contrast' {
  const tagged = closestAcross(el, '[data-theme]');
  const named = tagged?.getAttribute('data-theme');
  if (named === 'dark' || named === 'light' || named === 'high-contrast')
    return named;
  if (closestAcross(el, '.dark')) return 'dark';
  const view = el.ownerDocument.defaultView;
  return view?.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

/** Density inherited from the nearest `[density]` ancestor. @exception default-path */
export function inheritedDensity(el: Element): string | undefined {
  const found = el.parentNode
    ? closestAcross(el.parentElement ?? el, '[density]')
    : null;
  const value = found?.getAttribute('density');
  return value === 'compact' || value === 'spacious' ? value : undefined;
}

const tonesOf: Record<string, string> = {
  default: 'neutral',
  primary: 'primary',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
};

/** Builds the CSS custom-property declarations for a tone and variant. @exception default-path */
function vars(tone: string, variant: string): string {
  const c = (n: string) => `var(--war-color-${n})`;
  const set = (f: string, t: string, s: string) =>
    `--war-toggle-button-fill: ${f}; --war-toggle-button-text: ${t}; --war-toggle-button-stroke: ${s};`;
  if (variant === 'outlined') return set(c('surface'), c(tone), c(tone));
  if (variant === 'filled') return set(c(tone), c(`on-${tone}`), c(tone));
  return set(c(`${tone}-container`), c(`on-${tone}-container`), c(tone));
}

/** Ghost, theme, layout, size, density, disabled and print styles shared by every variant. */
const VISUAL_STATE_STYLES = `
:host([variant='ghost']) [part~='base'] {
  border-color: var(--war-togg-border-color, transparent);
}
:host([variant='ghost']) [part~='base']:not([aria-pressed='true']) {
  background: var(--war-togg-bg, transparent);
}
:host([theme='light']) { color-scheme: light; }
:host([theme='dark']) { color-scheme: dark; }
:host([theme='high-contrast']) [part~='base'] {
  border: 2px solid CanvasText;
  background: Canvas;
  color: CanvasText;
}
:host([theme='high-contrast']) [part~='base'][aria-pressed='true'] {
  background: Highlight;
  color: HighlightText;
  border-color: Highlight;
}
:host([full-width]) { display: block; }
:host([full-width]) [part~='base'] { inline-size: 100%; }
:host([align='start']) [part~='base'] { justify-content: flex-start; }
:host([align='center']) [part~='base'] { justify-content: center; }
:host([align='space-between']) [part~='base'] { justify-content: space-between; }
:host([size='xs']) [part~='base'] { min-block-size: var(--war-togg-height, 1.5rem); padding-inline: var(--war-space-xs); }
:host([size='sm']) [part~='base'] { min-block-size: var(--war-togg-height, 2rem); }
:host([size='md']) [part~='base'] { min-block-size: var(--war-togg-height, var(--war-control-block-size)); }
:host([size='lg']) [part~='base'] { min-block-size: var(--war-togg-height, 3rem); }
:host([data-density='compact']) [part~='base'] {
  padding-inline: var(--war-space-sm);
}
:host([data-density='spacious']) [part~='base'] {
  padding-inline: calc(var(--war-control-padding-inline) + var(--war-space-sm));
}
[part~='slotted-icon'] { display: contents; }
:host([disabled]) [part~='base'] { cursor: not-allowed; }
:host([variant='ghost'][disabled]) [part~='base'] {
  background: transparent;
  border-color: transparent;
}
:host([read-only]) [part~='base']:hover,
:host([read-only]) [part~='base']:active {
  box-shadow: none;
}
@media print {
  [part~='base'] {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
    border: 1px solid CanvasText;
    background: Canvas;
    color: CanvasText;
  }
  [part~='base'][aria-pressed='true'] {
    border: 3px double CanvasText;
    font-weight: bold;
    text-decoration: underline;
  }
}
`;

/** Variant, colour preset, theme, layout, print and state styles. @exception default-path */
export function visualStyles(): CSSResult {
  const rules: string[] = [];
  for (const variant of TOGGLE_VARIANTS)
    rules.push(`:host([variant='${variant}']) { ${vars('primary', variant)} }`);
  for (const color of TOGGLE_COLORS)
    rules.push(
      `:host([color='${color}']) { ${vars(tonesOf[color] ?? 'neutral', 'filled')} }`,
    );
  for (const color of TOGGLE_COLORS)
    for (const variant of TOGGLE_VARIANTS)
      rules.push(
        `:host([color='${color}'][variant='${variant}']) { ${vars(tonesOf[color] ?? 'neutral', variant)} }`,
      );
  rules.push(VISUAL_STATE_STYLES);
  return unsafeCSS(rules.join('\n'));
}
