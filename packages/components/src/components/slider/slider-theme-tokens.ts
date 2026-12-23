/** Documented `--war-slider-*` design token entry. */
export interface WarSliderToken {
  name: string;
  category:
    | 'colour'
    | 'spacing'
    | 'radius'
    | 'border'
    | 'typography'
    | 'elevation';
  default: string;
  description: string;
}


/** Complete token contract for `<war-slider>`. */
export const SLIDER_TOKENS: readonly WarSliderToken[] = [
  {
    name: '--war-slider-track-color',
    category: 'colour',
    default: 'var(--war-color-border)',
    description: 'Background colour of the track rail.',
  },
  {
    name: '--war-slider-track-hover-color',
    category: 'colour',
    default: 'var(--war-color-border)',
    description: 'Background colour of the track rail on hover.',
  },
  {
    name: '--war-slider-fill-color',
    category: 'colour',
    default: 'var(--war-color-primary)',
    description: 'Background colour of the active fill bar.',
  },
  {
    name: '--war-slider-fill-gradient',
    category: 'colour',
    default: '',
    description: 'Optional gradient override for the active fill bar.',
  },
  {
    name: '--war-slider-fill-hover-color',
    category: 'colour',
    default: 'var(--war-color-primary)',
    description: 'Active fill colour while hovered.',
  },
  {
    name: '--war-slider-fill-active-color',
    category: 'colour',
    default: 'var(--war-color-primary)',
    description: 'Active fill colour while pressed or dragging.',
  },
  {
    name: '--war-slider-thumb-color',
    category: 'colour',
    default: 'var(--war-color-surface)',
    description: 'Fill colour of the thumb.',
  },
  {
    name: '--war-slider-thumb-border',
    category: 'colour',
    default: 'var(--war-color-primary)',
    description: 'Border colour of the thumb.',
  },
  {
    name: '--war-slider-focus-ring',
    category: 'colour',
    default: 'var(--war-color-focus-ring)',
    description: 'Focus ring colour when focused via keyboard.',
  },
  {
    name: '--war-slider-hover-ring',
    category: 'colour',
    default: 'color-mix(in srgb, var(--war-color-focus-ring) 20%, transparent)',
    description: 'Halo colour around the thumb on hover or press.',
  },
  {
    name: '--war-slider-bubble-bg',
    category: 'colour',
    default: 'var(--war-color-surface)',
    description: 'Background colour of the floating value tooltip bubble.',
  },
  {
    name: '--war-slider-bubble-text',
    category: 'colour',
    default: 'var(--war-color-on-surface)',
    description: 'Text colour of the floating value tooltip bubble.',
  },
  {
    name: '--war-slider-bubble-border',
    category: 'colour',
    default: 'var(--war-color-border)',
    description: 'Border colour of the floating value tooltip bubble.',
  },
  {
    name: '--war-slider-mark-color',
    category: 'colour',
    default: 'var(--war-color-neutral)',
    description: 'Tick and mark colour along the track.',
  },
  {
    name: '--war-slider-track-tint',
    category: 'colour',
    default: 'var(--war-color-primary)',
    description: 'Tint colour for the opacity track preset.',
  },
  {
    name: '--war-slider-label-color',
    category: 'colour',
    default: 'var(--war-color-on-surface)',
    description: 'Text colour of the slider label.',
  },
  {
    name: '--war-slider-value-color',
    category: 'colour',
    default: 'var(--war-color-secondary)',
    description: 'Text colour of the value readout.',
  },
  {
    name: '--war-slider-track-size',
    category: 'spacing',
    default: 'var(--war-space-sm)',
    description: 'Thickness of the track rail.',
  },
  {
    name: '--war-slider-thumb-size',
    category: 'spacing',
    default: 'var(--war-indicator-size-md)',
    description: 'Diameter of the slider thumb.',
  },
  {
    name: '--war-slider-gap',
    category: 'spacing',
    default: 'var(--war-space-xs)',
    description: 'Vertical gap between header, track, and auxiliary rows.',
  },
  {
    name: '--war-slider-padding-inline',
    category: 'spacing',
    default: '0',
    description: 'Inline padding of the slider base container.',
  },
  {
    name: '--war-slider-vertical-size',
    category: 'spacing',
    default: '180px',
    description: 'Block size of a vertical slider.',
  },
  {
    name: '--war-slider-arc-size',
    category: 'spacing',
    default: '160px',
    description: 'Diameter of an arc or circular slider.',
  },
  {
    name: '--war-slider-track-radius',
    category: 'radius',
    default: 'var(--war-radius-full)',
    description: 'Corner radius of the track rail and fill.',
  },
  {
    name: '--war-slider-thumb-radius',
    category: 'radius',
    default: 'var(--war-radius-full)',
    description: 'Corner radius of the circular thumb.',
  },
  {
    name: '--war-slider-bubble-radius',
    category: 'radius',
    default: 'var(--war-radius-sm)',
    description: 'Corner radius of the floating tooltip bubble.',
  },
  {
    name: '--war-slider-track-border',
    category: 'border',
    default: 'none',
    description: 'Optional border shorthand around the track rail.',
  },
  {
    name: '--war-slider-border-width',
    category: 'border',
    default: 'var(--war-border-width)',
    description: 'Base border width for slider panels, buttons, and tooltips.',
  },
  {
    name: '--war-slider-thumb-border-width',
    category: 'border',
    default: 'calc(var(--war-border-width) * 2)',
    description: 'Border thickness of the slider thumb.',
  },
  {
    name: '--war-slider-font-family',
    category: 'typography',
    default: 'var(--war-font-family)',
    description: 'Font family used throughout the slider.',
  },
  {
    name: '--war-slider-font-size',
    category: 'typography',
    default: 'var(--war-font-size-sm)',
    description: 'Base font size for slider header and controls.',
  },
  {
    name: '--war-slider-label-font-weight',
    category: 'typography',
    default: 'var(--war-font-weight-semibold)',
    description: 'Font weight of the slider label.',
  },
  {
    name: '--war-slider-value-font-size',
    category: 'typography',
    default: 'var(--war-font-size-sm)',
    description: 'Font size of the value text.',
  },
  {
    name: '--war-slider-numeric',
    category: 'typography',
    default: 'tabular-nums',
    description: 'Numeric glyph style (`font-variant-numeric`).',
  },
  {
    name: '--war-slider-thumb-shadow',
    category: 'elevation',
    default: 'var(--war-elevation-none)',
    description: 'Resting elevation shadow on the slider thumb.',
  },
  {
    name: '--war-slider-bubble-shadow',
    category: 'elevation',
    default: 'var(--war-elevation-sm)',
    description: 'Elevation shadow on the floating value bubble.',
  },
  {
    name: '--war-slider-popover-shadow',
    category: 'elevation',
    default: 'var(--war-elevation-md)',
    description: 'Elevation shadow on the floating popover dialog.',
  },
] as const;


export const sliderTokens = SLIDER_TOKENS;
