import { colorScale, contrastRatio, contrastReport, definePalette, fontScale, paletteTokens, palettes, themes, type BrandInput, type ColorPalette, type ContrastCheck, type PaletteName } from '@warlockcode/warui-themes';

export {
  colorScale,
  contrastRatio,
  contrastReport,
  definePalette,
  fontScale,
  paletteTokens,
  palettes,
  themes,
  type BrandInput,
  type ColorPalette,
  type ContrastCheck,
  type PaletteName,
};


export const BUTTON_GROUP_THEMES = ['light', 'dark', 'auto', 'high-contrast'] as const;

export const BUTTON_GROUP_DENSITIES = ['compact', 'comfortable', 'spacious'] as const;


/** States reflected on the host as `:state()` and `data-state`. The set is stable. */
export const BUTTON_GROUP_STATES = [
  'hovered',
  'selected',
  'focused',
  'disabled',
  'loading',
  'empty',
] as const;


/** Stable list of exposed CSS shadow parts on `war-button-group`. */
export const BUTTON_GROUP_PARTS = [
  'group',
  'header',
  'label',
  'caption',
  'button',
  'trigger',
  'clear',
  'separator',
  'indicator',
  'panel',
  'menu-item',
  'tooltip',
  'reason',
  'confirm',
  'confirm-accept',
  'confirm-cancel',
  'undo',
  'undo-button',
  'feedback',
  'empty',
] as const;


export type WarButtonGroupTheme = (typeof BUTTON_GROUP_THEMES)[number];

export type WarButtonGroupDensity = (typeof BUTTON_GROUP_DENSITIES)[number];

export type WarButtonGroupState = (typeof BUTTON_GROUP_STATES)[number];

export type WarButtonGroupPart = (typeof BUTTON_GROUP_PARTS)[number];

export type WarButtonGroupResolvedTheme = Exclude<WarButtonGroupTheme, 'auto'>;


/** Non-colour marker cues paired with palette entries so colour is never the sole cue. */
export const BUTTON_GROUP_PALETTE_MARKERS = ['●', '▲', '■', '◆', '★', '✕', '○', '◈'] as const;


export const BUTTON_GROUP_PALETTE_ALIASES = {
  sequential: 'blues',
  diverging: 'orange-blue',
  categorical: 'brand',
  accessible: 'okabe-ito',
} as const satisfies Record<string, PaletteName>;


export type WarButtonGroupPaletteName =
  | PaletteName
  | keyof typeof BUTTON_GROUP_PALETTE_ALIASES;


/** Documented `--war-button-group-*` design token descriptor. */
export interface WarButtonGroupToken {
  readonly name: string;
  readonly default: string;
  readonly description: string;
}


/** Stable design token contract for `war-button-group`. */
export const BUTTON_GROUP_TOKENS: readonly WarButtonGroupToken[] = [
  {
    name: '--war-button-group-background',
    default: 'transparent',
    description: 'Container background of the button group.',
  },
  {
    name: '--war-button-group-surface',
    default: 'var(--war-color-surface)',
    description: 'Surface background for sticky/floating groups, panels, confirm and undo bars.',
  },
  {
    name: '--war-button-group-foreground',
    default: 'var(--war-color-on-surface)',
    description: 'Foreground text colour for labels, captions and group surfaces.',
  },
  {
    name: '--war-button-group-border',
    default: 'var(--war-color-border)',
    description: 'Border colour for panels, prompts and dividers.',
  },
  {
    name: '--war-button-group-border-width',
    default: 'var(--war-border-width)',
    description: 'Border width of the group, triggers and overlays.',
  },
  {
    name: '--war-button-group-radius',
    default: 'var(--war-radius-md)',
    description: 'Corner radius of the group, attached corners, indicator and overlays.',
  },
  {
    name: '--war-button-group-gap',
    default: 'var(--war-space-sm)',
    description: 'Gap between unattached buttons.',
  },
  {
    name: '--war-button-group-padding-inline',
    default: 'var(--war-control-padding-inline)',
    description: 'Inline padding of group controls (density-aware).',
  },
  {
    name: '--war-button-group-padding-block',
    default: 'var(--war-space-xs)',
    description: 'Block padding of floating toolbars and overlays.',
  },
  {
    name: '--war-button-group-control-size',
    default: 'var(--war-control-block-size)',
    description: 'Minimum block size of buttons and triggers (density-aware).',
  },
  {
    name: '--war-button-group-shadow',
    default: 'var(--war-elevation-none)',
    description: 'Elevation shadow of the group container.',
  },
  {
    name: '--war-button-group-floating-shadow',
    default: 'var(--war-elevation-md)',
    description: 'Elevation shadow of floating toolbars, popovers and menus.',
  },
  {
    name: '--war-button-group-font-family',
    default: 'var(--war-font-family)',
    description: 'Font family of the group, labels and triggers.',
  },
  {
    name: '--war-button-group-font-size',
    default: 'var(--war-font-size-md)',
    description: 'Base font size of the group.',
  },
  {
    name: '--war-button-group-font-weight',
    default: 'var(--war-font-weight-semibold)',
    description: 'Font weight of labels and group triggers.',
  },
  {
    name: '--war-button-group-line-height',
    default: 'var(--war-line-height-normal)',
    description: 'Line height of group text.',
  },
  {
    name: '--war-button-group-numeric',
    default: 'tabular-nums',
    description: 'Numeric typography style (font-variant-numeric) for labels and badge counts.',
  },
  {
    name: '--war-button-group-separator',
    default: 'var(--war-color-border)',
    description: 'Colour of decorative button separators.',
  },
  {
    name: '--war-button-group-selected-background',
    default: 'var(--war-color-primary)',
    description: 'Background colour of selected buttons and the sliding indicator.',
  },
  {
    name: '--war-button-group-selected-foreground',
    default: 'var(--war-color-on-primary)',
    description: 'Text colour of selected buttons.',
  },
  {
    name: '--war-button-group-badge-background',
    default: 'var(--war-color-danger)',
    description: 'Background colour of button badges.',
  },
  {
    name: '--war-button-group-badge-foreground',
    default: 'var(--war-color-on-danger)',
    description: 'Text colour of button badges.',
  },
  {
    name: '--war-button-group-tooltip-background',
    default: 'var(--war-color-on-surface)',
    description: 'Background colour of the group tooltip.',
  },
  {
    name: '--war-button-group-tooltip-foreground',
    default: 'var(--war-color-surface)',
    description: 'Text colour of the group tooltip.',
  },
  {
    name: '--war-button-group-focus-ring-width',
    default: 'var(--war-focus-width)',
    description: 'Width of focus rings inside the group.',
  },
  {
    name: '--war-button-group-focus-ring-color',
    default: 'var(--war-color-focus-ring)',
    description: 'Colour of focus rings inside the group.',
  },
  {
    name: '--war-button-group-offset',
    default: '0px',
    description: 'Sticky edge offset when sticky is top or bottom.',
  },
] as const;
