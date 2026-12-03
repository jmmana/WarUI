/** Global token values of the high-contrast theme. Every text pair is at least 7:1, every UI pair at least 4.5:1. */
export const gridHighContrastPalette: Readonly<Record<string, string>> =
  Object.freeze({
    'color-surface': '#000000',
    'color-on-surface': '#ffffff',
    'color-border': '#ffffff',
    'color-focus-ring': '#ffff00',
    'color-primary': '#ffff00',
    'color-on-primary': '#000000',
    'color-danger': '#ff8080',
    'color-on-danger': '#000000',
    'border-width-strong': '3px',
    'focus-width': '3px',
  });

/** Non-color indicator and forced-colors system color for each grid state. */
export const gridForcedColorsMap: Readonly<
  Record<string, { indicator: string; systemColor: string }>
> = Object.freeze({
  focus: { indicator: 'outline of at least 3px', systemColor: 'Highlight' },
  selected: {
    indicator: 'thick outline and a check glyph',
    systemColor: 'Highlight',
  },
  error: {
    indicator: 'dashed border and an error icon',
    systemColor: 'LinkText',
  },
  sorted: {
    indicator: 'underlined header and an arrow',
    systemColor: 'CanvasText',
  },
  border: { indicator: 'solid border', systemColor: 'CanvasText' },
});

const defaultSelector = '[data-war-grid]';

/** Theme rules for `data-war-theme="high-contrast"`. No state relies on color alone. */
export function gridHighContrastCss(selector = defaultSelector): string {
  const s = `${selector}[data-war-theme="high-contrast"]`;
  const tokens = Object.entries(gridHighContrastPalette)
    .map(([name, value]) => `--war-${name}:${value}`)
    .join(';');
  return (
    `${s}{${tokens};--war-grid-selection-outline-width:var(--war-border-width-strong);` +
    `--war-grid-border-width:var(--war-border-width-strong)}` +
    `${s} [aria-selected="true"]{outline:var(--war-grid-selection-outline-width) solid var(--war-grid-focus-ring)}` +
    `${s} [aria-invalid="true"]{border-style:dashed}` +
    `${s} [aria-sort]:not([aria-sort="none"]){text-decoration:underline}` +
    `${s} :focus-visible{outline-width:var(--war-focus-width)}`
  );
}

/**
 * Forced-colors rules mapping states to system colors. With `emulate` the rules
 * are not wrapped in the media query, for demos and tests.
 */
export function gridForcedColorsCss(
  selector = defaultSelector,
  options: { readonly emulate?: boolean } = {},
): string {
  const s = selector;
  const body =
    `${s} [role="columnheader"],${s} [role="gridcell"]{border:1px solid CanvasText}` +
    `${s} :focus-visible{outline:3px solid Highlight}` +
    `${s} [aria-selected="true"]{outline:3px solid Highlight}` +
    `${s} [aria-invalid="true"]{border-style:dashed;border-color:LinkText}` +
    `${s} svg,${s} [data-icon]{color:currentColor;fill:currentColor;forced-color-adjust:auto}`;
  return options.emulate ? body : `@media (forced-colors: active){${body}}`;
}
