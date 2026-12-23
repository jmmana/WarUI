import { colorScale, contrastRatio, contrastReport, createTheme, definePalette, fontScale, paletteTokens, palettes, themes, type BrandInput, type BrandTheme, type ColorPalette, type ContrastCheck, type ExportOptions, type PaletteKind, type PaletteName } from '@warlockcode/warui-themes';

export {
  colorScale,
  contrastRatio,
  contrastReport,
  createTheme,
  definePalette,
  fontScale,
  paletteTokens,
  palettes,
  themes,
  type BrandInput,
  type BrandTheme,
  type ColorPalette,
  type ContrastCheck,
  type ExportOptions,
  type PaletteKind,
  type PaletteName,
};


export const COPY_THEMES = ['auto', 'light', 'dark', 'high-contrast'] as const;

export const COPY_DENSITIES = ['compact', 'comfortable', 'spacious'] as const;

/** Stable CSS custom states and `data-state` tokens reflected by `war-copy-button`. */
export const COPY_STATES = [
  'idle',
  'success',
  'error',
  'hovered',
  'focused',
  'selected',
  'disabled',
  'loading',
  'empty',
] as const;

/** Stable exposed `::part()` names of `war-copy-button`. */
export const COPY_PARTS = [
  'base',
  'header',
  'start',
  'copy-icon',
  'icon',
  'error-icon',
  'spinner',
  'label',
  'hint',
  'count',
  'end',
  'tooltip',
  'preview',
  'manual',
  'reason',
  'empty',
  'status',
] as const;


export type WarCopyTheme = (typeof COPY_THEMES)[number];

export type ResolvedCopyTheme = Exclude<WarCopyTheme, 'auto'>;

export type WarCopyDensity = (typeof COPY_DENSITIES)[number];

export type WarCopyCssState = (typeof COPY_STATES)[number];

export type WarCopyPart = (typeof COPY_PARTS)[number];


/** A documented `--war-copy-*` design token and its default value. */
export interface CopyButtonToken {
  name: string;
  /** Default value built from base `--war-*` tokens; empty when role-derived. */
  default: string;
  description: string;
}


/** Stable token contract for `war-copy-button` and its toast portal. */
export const copyButtonTokens: readonly CopyButtonToken[] = [
  {
    name: '--war-copy-button-background',
    default: '',
    description: 'Custom background; overrides the tone and appearance fill.',
  },
  {
    name: '--war-copy-button-foreground',
    default: '',
    description: 'Custom foreground; overrides the tone and appearance text.',
  },
  {
    name: '--war-copy-button-border',
    default: '',
    description:
      'Custom border colour; overrides the tone and appearance stroke.',
  },
  {
    name: '--war-copy-button-border-width',
    default: 'var(--war-border-width)',
    description: 'Border width; doubled in high-contrast theme.',
  },
  {
    name: '--war-copy-button-radius',
    default: 'var(--war-radius-md)',
    description: 'Corner radius; overrides the shape attribute.',
  },
  {
    name: '--war-copy-button-padding-inline',
    default: 'var(--war-control-padding-inline, var(--war-space-md))',
    description: 'Inline padding; density adjusts it.',
  },
  {
    name: '--war-copy-button-padding-block',
    default: 'var(--war-space-xs)',
    description: 'Block padding; density adjusts it.',
  },
  {
    name: '--war-copy-button-gap',
    default: 'var(--war-space-xs)',
    description:
      'Space between icon, label, hint and counter; density adjusts it.',
  },
  {
    name: '--war-copy-button-min-block-size',
    default: 'var(--war-control-block-size)',
    description:
      'Minimum button block size; size and coarse pointers adjust it.',
  },
  {
    name: '--war-copy-button-font-family',
    default: 'var(--war-font-family)',
    description: 'Font family of the button label and controls.',
  },
  {
    name: '--war-copy-button-font-size',
    default: 'var(--war-font-size-md)',
    description: 'Font size; size and fontScale adjust it.',
  },
  {
    name: '--war-copy-button-font-weight',
    default: 'var(--war-font-weight-semibold)',
    description: 'Font weight of the button label.',
  },
  {
    name: '--war-copy-button-numeric',
    default: 'tabular-nums',
    description:
      'Numeric figure style (`font-variant-numeric`) for counters and numbers.',
  },
  {
    name: '--war-copy-button-shadow',
    default: 'var(--war-elevation-none, none)',
    description: 'Button elevation shadow.',
  },
  {
    name: '--war-copy-button-tooltip-background',
    default: 'var(--war-color-on-surface)',
    description: 'Tooltip background colour.',
  },
  {
    name: '--war-copy-button-tooltip-foreground',
    default: 'var(--war-color-surface)',
    description: 'Tooltip text colour.',
  },
  {
    name: '--war-copy-button-tooltip-radius',
    default: 'var(--war-radius-md)',
    description: 'Tooltip corner radius.',
  },
  {
    name: '--war-copy-button-tooltip-shadow',
    default: 'var(--war-elevation-sm, none)',
    description: 'Tooltip elevation shadow.',
  },
  {
    name: '--war-copy-button-overlay-offset',
    default: 'var(--war-space-xs)',
    description: 'Distance of `overlay` from the corner of the parent.',
  },
  {
    name: '--war-copy-button-adornment-offset',
    default: 'var(--war-space-xs)',
    description: 'Distance of `adornment` from the end of the field.',
  },
  {
    name: '--war-copy-button-hint-max-size',
    default: '8ch',
    description: 'Maximum width of `hint` before ellipsis truncation.',
  },
  {
    name: '--war-copy-button-animation-duration',
    default: 'var(--war-duration-slow)',
    description: 'Length of the pulse/draw animation.',
  },
  {
    name: '--war-copy-button-preview-font-family',
    default: 'var(--war-font-mono, monospace)',
    description: 'Font family of the copied text preview.',
  },
  {
    name: '--war-copy-button-preview-color',
    default: 'currentColor',
    description:
      'Text colour of the copied preview; can bind to palette tokens.',
  },
  {
    name: '--war-copy-button-status-accent',
    default: 'var(--war-color-primary)',
    description:
      'Accent colour for status indicators; can bind to palette tokens.',
  },
  {
    name: '--war-copy-toast-background',
    default: 'var(--war-color-on-surface)',
    description:
      'Toast background (toasts live in the page, not the shadow root).',
  },
  {
    name: '--war-copy-toast-foreground',
    default: 'var(--war-color-surface)',
    description: 'Toast text colour.',
  },
  {
    name: '--war-copy-toast-radius',
    default: 'var(--war-radius-md)',
    description: 'Toast corner radius.',
  },
];
