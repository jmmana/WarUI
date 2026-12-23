/** Allowed values of the button's enumerated properties, shared by its features. */
export const LOADING_LABELS = ['keep', 'hide', 'replace'] as const;
export const VISUAL_VARIANTS = [
  'solid',
  'tonal',
  'outlined',
  'ghost',
  'link',
  'elevated',
  'gradient',
] as const;
export const LEGACY_VARIANTS = [
  'primary',
  'secondary',
  'tertiary',
  'danger',
] as const;
export const ALL_VARIANTS = [...VISUAL_VARIANTS, ...LEGACY_VARIANTS] as const;
export const CONTRAST_MODES = ['auto', 'enforce', 'off'] as const;
export const LINK_UNDERLINES = ['always', 'hover', 'none'] as const;
export const ELEMENT_TAGS = ['button', 'a', 'div', 'span'] as const;
export const BUTTON_THEMES = [
  'auto',
  'system',
  'light',
  'dark',
  'high-contrast',
] as const;
export const COLOR_SCHEMES = ['light', 'dark', 'system'] as const;
export const FORCED_STATES = [
  'rest',
  'hover',
  'active',
  'focus',
  'disabled',
] as const;
