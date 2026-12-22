/**
 * The same glyphs as plain SVG text, for server rendering and pages without
 * JavaScript. It needs neither Lit nor the element.
 */
import { escapeHtml } from '@warlockcode/warui-core/grid/safe-render';
import type { WarIconGlyph } from './icon-registry.js';
import { getIconSize, type WarIconSize } from './icon-size.js';

export type { WarIconGlyph } from './icon-registry.js';
export { getIconSize, type WarIconSize } from './icon-size.js';

export interface WarIconSvgOptions {
  size?: WarIconSize | undefined;
  /** Accessible name; without it the drawing is hidden from assistive tools. */
  label?: string | undefined;
  /** Extra classes of the `svg`. */
  class?: string | undefined;
  /** `rtl` mirrors a directional glyph. */
  direction?: 'ltr' | 'rtl' | undefined;
}

/** Renders a glyph as a complete `<svg>` string with every value escaped. */
export function renderIconSvg(
  icon: WarIconGlyph,
  options: WarIconSvgOptions = {},
): string {
  const { pixels, css } = getIconSize(options.size);
  const label = options.label?.trim();
  const classes = [
    'war-icon',
    icon.directional ? 'war-icon-directional' : '',
    options.class ?? '',
  ];
  const attributes = {
    class: classes.filter(Boolean).join(' '),
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 0 24 24',
    width: pixels,
    height: pixels,
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 1.75,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    style: `inline-size:${css};block-size:${css};stroke-width:var(--war-icon-stroke-width,1.75)`,
    ...(label
      ? { role: 'img', 'aria-label': label }
      : { 'aria-hidden': 'true' }),
    focusable: 'false',
  };
  const markup = Object.entries(attributes)
    .map(([name, value]) => `${name}="${escapeHtml(value)}"`)
    .join(' ');
  const mirror =
    options.direction === 'rtl' && icon.directional
      ? ' transform="matrix(-1 0 0 1 24 0)"'
      : '';
  return `<svg ${markup}><path d="${escapeHtml(icon.path)}"${mirror}/></svg>`;
}
