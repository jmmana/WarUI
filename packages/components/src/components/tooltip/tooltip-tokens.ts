/** One documented `--war-tooltip-*` token. */
export interface TooltipToken {
  name: string;
  category:
    | 'color'
    | 'border'
    | 'radius'
    | 'spacing'
    | 'typography'
    | 'elevation'
    | 'layout'
    | 'focus'
    | 'high-contrast';
  /** `paint` tokens never move the bubble; `layout` tokens change its size. */
  affects: 'paint' | 'layout';
  /** CSS property the token controls. */
  property: string;
  /** Documented fallback, built from base `--war-*` tokens. */
  default: string;
  description: string;
}

/** 'n' number, 's' string, 'b' boolean, 'd' date, 'f' formula. */
const t = (
  name: string,
  category: TooltipToken['category'],
  affects: TooltipToken['affects'],
  property: string,
  value: string,
  description: string,
): TooltipToken => ({
  name: `--war-tooltip-${name}`,
  category,
  affects,
  property,
  default: value,
  description,
});

/** The stable token contract of `war-tooltip`; every visual detail of the bubble reads one of these. */
export const TOOLTIP_TOKENS: readonly TooltipToken[] = [
  t(
    'background',
    'color',
    'paint',
    'background-color',
    'var(--war-color-on-surface)',
    'Bubble fill; follows the variant and theme.',
  ),
  t(
    'color',
    'color',
    'paint',
    'color',
    'var(--war-color-surface)',
    'Bubble text colour.',
  ),
  t(
    'accent',
    'color',
    'paint',
    'border-color',
    'transparent',
    'Accent from a palette; colours the border of default tooltips.',
  ),
  t(
    'trigger-accent',
    'color',
    'paint',
    'text-decoration-color',
    'currentColor',
    'Underline colour of the trigger while a palette is set.',
  ),
  t(
    'title-color',
    'color',
    'paint',
    'color',
    'inherit',
    'Colour of the title line.',
  ),
  t(
    'border-color',
    'border',
    'paint',
    'border-color',
    'transparent',
    'Border colour and arrow outline; severity types set it.',
  ),
  t(
    'arrow-border-color',
    'border',
    'paint',
    'background-color',
    'var(--war-tooltip-border-color)',
    'Arrow outline colour.',
  ),
  t(
    'border-width',
    'border',
    'layout',
    'border-width',
    'var(--war-border-width, 1px)',
    'Border width.',
  ),
  t(
    'radius',
    'radius',
    'paint',
    'border-radius',
    'var(--war-radius-sm)',
    'Corner radius; labels default to a pill.',
  ),
  t(
    'padding-block',
    'spacing',
    'layout',
    'padding-block',
    'var(--war-space-xs)',
    'Block padding; size and density change it.',
  ),
  t(
    'padding-inline',
    'spacing',
    'layout',
    'padding-inline',
    'var(--war-space-sm)',
    'Inline padding; size and density change it.',
  ),
  t(
    'gap',
    'spacing',
    'layout',
    'inset',
    '8px',
    'Distance between trigger and bubble.',
  ),
  t(
    'offset',
    'spacing',
    'layout',
    'inset',
    '0px',
    'Cross-axis offset from the trigger.',
  ),
  t(
    'max-width',
    'layout',
    'layout',
    'max-inline-size',
    '22rem',
    'Inline size limit.',
  ),
  t(
    'label-height',
    'layout',
    'layout',
    'min-block-size',
    '1.5rem',
    'Minimum height of a compact label.',
  ),
  t(
    'min-target-size',
    'layout',
    'layout',
    'min-block-size',
    '1.5rem',
    'Smallest size of a button inside the bubble, also in compact density.',
  ),
  t(
    'skeleton-inline-size',
    'layout',
    'layout',
    'min-inline-size',
    '9rem',
    'Reserved placeholder width.',
  ),
  t(
    'skeleton-block-size',
    'layout',
    'layout',
    'min-block-size',
    '2.25rem',
    'Reserved placeholder height.',
  ),
  t(
    'font-family',
    'typography',
    'layout',
    'font-family',
    'var(--war-font-family, inherit)',
    'Font family of the bubble.',
  ),
  t(
    'font-size',
    'typography',
    'layout',
    'font-size',
    'var(--war-font-size-sm)',
    'Font size; size changes it.',
  ),
  t(
    'font-weight',
    'typography',
    'layout',
    'font-weight',
    'inherit',
    'Font weight of the text.',
  ),
  t(
    'line-height',
    'typography',
    'layout',
    'line-height',
    'var(--war-line-height-normal, 1.5)',
    'Line height.',
  ),
  t(
    'title-weight',
    'typography',
    'layout',
    'font-weight',
    'var(--war-font-weight-semibold, 600)',
    'Font weight of the title line.',
  ),
  t(
    'numeric',
    'typography',
    'layout',
    'font-variant-numeric',
    'tabular-nums',
    'Numeric style of the text (tabular figures by default).',
  ),
  t('shadow', 'elevation', 'paint', 'box-shadow', 'none', 'Elevation.'),
  t(
    'opacity',
    'color',
    'paint',
    'opacity',
    '1',
    'Surface opacity between 0.92 and 1.',
  ),
  t(
    'blur',
    'elevation',
    'paint',
    'backdrop-filter',
    '0px',
    'Background blur radius.',
  ),
  t(
    'z-index',
    'layout',
    'paint',
    'z-index',
    'var(--war-z-tooltip, 1600)',
    'Layer for local and portaled tooltips.',
  ),
  t(
    'focus-ring-color',
    'focus',
    'paint',
    'outline-color',
    'var(--war-color-focus-ring, Highlight)',
    'Focus ring colour of controls inside the bubble.',
  ),
  t(
    'focus-ring-width',
    'focus',
    'paint',
    'outline-width',
    '2px',
    'Focus ring width of controls inside the bubble.',
  ),
  t(
    'hc-border-width',
    'high-contrast',
    'layout',
    'border-width',
    '2px',
    'Border width under theme="high-contrast".',
  ),
  t(
    'hc-border-color',
    'high-contrast',
    'paint',
    'border-color',
    'var(--war-color-on-surface, CanvasText)',
    'Border colour under theme="high-contrast".',
  ),
];

/** Names of every documented token. */
export const TOOLTIP_TOKEN_NAMES: readonly string[] = TOOLTIP_TOKENS.map(
  (token) => token.name,
);
