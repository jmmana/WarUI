import type { PaletteName, ColorPalette } from '@warlockcode/warui-themes';

export type WarTextAreaTheme = 'light' | 'dark' | 'auto' | 'high-contrast';

export type WarTextAreaResolvedTheme = 'light' | 'dark' | 'high-contrast';

export type WarTextAreaColorScale =
  'auto' | 'accessible' | 'sequential' | 'diverging' | 'categorical';

export type WarTextAreaPaletteName = PaletteName;

export type WarTextAreaColorPalette = Omit<ColorPalette, 'colorBlindSafe'> & {
  colorBlindSafe?: boolean;
};

export interface WarTextAreaToken {
  name: string;
  category:
    | 'color'
    | 'spacing'
    | 'radius'
    | 'border'
    | 'typography'
    | 'elevation'
    | 'state'
    | 'chrome';
  default: string;
  description: string;
}

export interface WarTextAreaPart {
  name: string;
  description: string;
}

export type WarTextAreaStateName =
  | 'hovered'
  | 'selected'
  | 'focused'
  | 'focus-visible'
  | 'disabled'
  | 'readonly'
  | 'loading'
  | 'empty'
  | 'invalid'
  | 'warning'
  | 'success'
  | 'dirty'
  | 'pristine'
  | 'touched'
  | 'fullscreen'
  | 'drag-over';

export interface WarTextAreaStateDoc {
  name: WarTextAreaStateName;
  description: string;
}

export interface WarTextAreaBrandInput {
  color: string;
  radius?: string;
  font?: string;
  scheme?: 'light' | 'dark';
}

export interface WarTextAreaContrastCheck {
  name: string;
  foreground: string;
  background: string;
  ratio: number;
  required: number;
  pass: boolean;
}

export interface WarTextAreaBrandTheme {
  tokens: Record<string, string>;
  contrast: WarTextAreaContrastCheck[];
  ok: boolean;
  failing: string[];
  css(scope?: string): string;
}

export interface WarTextAreaExportTokensOptions {
  theme?: WarTextAreaResolvedTheme;
  selector?: string;
  contrast?: boolean;
  overrides?: Record<string, string>;
}

export interface WarTextAreaApplyTokensOptions {
  nonce?: string;
  selector?: string;
}

export const VALID_THEMES = new Set<string>([
  'light',
  'dark',
  'auto',
  'high-contrast',
]);

export const VALID_RESOLVED_THEMES = new Set<string>([
  'light',
  'dark',
  'high-contrast',
]);

export const VALID_DENSITIES = new Set<string>([
  'compact',
  'comfortable',
  'spacious',
]);

export const VALID_COLOR_SCALES = new Set<string>([
  'auto',
  'accessible',
  'sequential',
  'diverging',
  'categorical',
]);
