/** Theming helpers for WarMultiSelect: token manifest, slot classes, contrast (pure). */

export interface MultiSelectToken {
  name: string;
  group: 'tags' | 'panel' | 'options' | 'control' | 'focus' | 'motion';
  fallback: string;
}

/** Public custom properties of the field and where they apply. */
export const MULTI_SELECT_TOKENS: readonly MultiSelectToken[] = [
  {
    name: '--war-multiselect-control-bg',
    group: 'control',
    fallback: '--war-color-surface',
  },
  {
    name: '--war-multiselect-control-border',
    group: 'control',
    fallback: '--war-color-border',
  },
  {
    name: '--war-multiselect-control-border-focus',
    group: 'control',
    fallback: '--war-color-focus-ring',
  },
  {
    name: '--war-multiselect-control-border-invalid',
    group: 'control',
    fallback: '--war-color-danger',
  },
  {
    name: '--war-multiselect-panel-bg',
    group: 'panel',
    fallback: '--war-color-surface',
  },
  {
    name: '--war-multiselect-panel-border',
    group: 'panel',
    fallback: '--war-color-border',
  },
  {
    name: '--war-multiselect-panel-radius',
    group: 'panel',
    fallback: '--war-radius-md',
  },
  {
    name: '--war-multiselect-option-hover-bg',
    group: 'options',
    fallback: '--war-color-surface-variant',
  },
  {
    name: '--war-multiselect-option-selected-bg',
    group: 'options',
    fallback: '--war-color-surface-variant',
  },
  {
    name: '--war-multiselect-tag-bg',
    group: 'tags',
    fallback: '--war-color-surface-variant',
  },
  { name: '--war-focus-ring-width', group: 'focus', fallback: '2px' },
  { name: '--war-focus-ring-offset', group: 'focus', fallback: '1px' },
  {
    name: '--war-multiselect-panel-transition',
    group: 'motion',
    fallback: '150ms',
  },
];

/** Slot name to the shadow part that carries its class and style overrides. */
export const MULTI_SELECT_SLOT_PARTS: Readonly<Record<string, string>> = {
  control: 'base',
  tag: 'chip',
  tagRemove: 'chip-remove',
  input: 'input',
  panel: 'listbox',
  option: 'option',
  helper: 'helper',
  error: 'error',
};

export type MultiSelectSlotValue<S> = string | ((state: S) => string);

/** Resolves a static or state-aware class string. */
export function multiSelectSlotValue<S>(
  value: MultiSelectSlotValue<S> | undefined,
  state: S,
): string {
  return typeof value === 'function' ? value(state) : (value ?? '');
}

/** WCAG relative luminance of an sRGB colour given as 0-255 channels. */
export function multiSelectLuminance(
  rgb: readonly [number, number, number],
): number {
  const lin = (c: number): number => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
}

/** WCAG contrast ratio between two colours (1 to 21). */
export function multiSelectContrast(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
): number {
  const la = multiSelectLuminance(a);
  const lb = multiSelectLuminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

/** CSS text that sets the given tokens on a theme selector. */
export function multiSelectThemeCss(
  selector: string,
  tokens: Readonly<Record<string, string>>,
): string {
  const body = Object.entries(tokens)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  return `${selector} {\n${body}\n}`;
}

/** Tokens a theme must define, checked against the manifest. */
export function multiSelectMissingTokens(
  tokens: Readonly<Record<string, string>>,
  required: readonly string[] = MULTI_SELECT_TOKENS.filter(
    (t) => t.group !== 'motion',
  ).map((t) => t.name),
): string[] {
  return required.filter((n) => !(n in tokens));
}

/** State passed to a state-aware slot class function. */
export interface MultiSelectSlotState {
  index: number;
  selected: boolean;
  active: boolean;
  disabled: boolean;
}
