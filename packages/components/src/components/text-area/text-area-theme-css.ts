import { themes, scales } from '@warlockcode/warui-themes';
import {
  VALID_COLOR_SCALES,
  VALID_THEMES,
  type WarTextAreaColorScale,
  type WarTextAreaPart,
  type WarTextAreaStateDoc,
  type WarTextAreaTheme,
} from './text-area-theme-types.js';

/** Stable, documented list of CSS `::part(...)` targets exposed by `war-text-area`. */
export const textAreaParts: readonly WarTextAreaPart[] = [
  {
    name: 'base',
    description: 'Outer wrapper containing label, container, and footer.',
  },
  { name: 'label', description: 'Field label element.' },
  {
    name: 'container',
    description: 'Bordered box wrapping toolbars, field row, and panels.',
  },
  {
    name: 'field-row',
    description:
      'Horizontal row holding prefix, gutter, textarea wrapper, suffix, and corner actions.',
  },
  { name: 'prefix', description: 'Prefix slot container.' },
  { name: 'suffix', description: 'Suffix slot container.' },
  { name: 'gutter', description: 'Line-number gutter container.' },
  { name: 'gutter-line', description: 'Individual line entry in the gutter.' },
  {
    name: 'line',
    description: 'Individual line element (gutter line or semantic line item).',
  },
  {
    name: 'textarea-wrapper',
    description:
      'Relative wrapper around the textarea, backdrop, and empty slot.',
  },
  { name: 'scroll-fade-top', description: 'Top scroll fade indicator.' },
  { name: 'scroll-fade-bottom', description: 'Bottom scroll fade indicator.' },
  {
    name: 'backdrop',
    description: 'Syntax/validation highlight backdrop mirror.',
  },
  { name: 'textarea', description: 'Native multi-line `<textarea>` element.' },
  {
    name: 'empty-state',
    description: 'Custom empty-state slot overlay when value is empty.',
  },
  { name: 'resize-handle', description: 'Accessible resize grip button.' },
  { name: 'resize-grip', description: 'Visual corner resize grip indicator.' },
  {
    name: 'actions',
    description: 'Corner actions bar (clear, copy, fullscreen, attach, send).',
  },
  { name: 'toolbar', description: 'Header formatting and action toolbar.' },
  {
    name: 'footer-toolbar',
    description: 'Footer formatting and action toolbar.',
  },
  { name: 'toolbar-item', description: 'Individual toolbar button or toggle.' },
  {
    name: 'footer',
    description:
      'Footer row holding validation messages, save indicator, and counter.',
  },
  { name: 'messages', description: 'Validation and helper message list.' },
  { name: 'busy', description: 'Async validation busy indicator.' },
  { name: 'error', description: 'Validation error message.' },
  { name: 'warning', description: 'Validation or limit warning message.' },
  { name: 'success', description: 'Success feedback message.' },
  { name: 'hint', description: 'Helper hint message.' },
  { name: 'counter', description: 'Character, word, and line counter.' },
  {
    name: 'limit-meter',
    description: 'Palette-aware non-color + color limit meter bar.',
  },
  { name: 'tooltip', description: 'Accessible tooltip element.' },
  {
    name: 'text-alternative',
    description: 'Plain-text summary alternative region.',
  },
  { name: 'line-items', description: 'Semantic line list container.' },
  { name: 'reason', description: 'Disabled or read-only explanation text.' },
];

/** Stable, documented list of host states reflected via `:state(...)` and `data-state`. */
export const textAreaStates: readonly WarTextAreaStateDoc[] = [
  {
    name: 'hovered',
    description: 'Pointer is hovering over the interactive field.',
  },
  {
    name: 'selected',
    description: 'Text selection inside the textarea is non-empty.',
  },
  { name: 'focused', description: 'The component currently holds focus.' },
  {
    name: 'focus-visible',
    description: 'Keyboard focus ring should be visible.',
  },
  {
    name: 'disabled',
    description: 'Control is disabled (own or ancestor fieldset).',
  },
  { name: 'readonly', description: 'Control is read-only.' },
  {
    name: 'loading',
    description: 'Async validation, transform, or save operation is active.',
  },
  { name: 'empty', description: 'Current value is empty.' },
  { name: 'invalid', description: 'Visible validation errors are present.' },
  {
    name: 'warning',
    description: 'Warnings or soft-limit alerts are present.',
  },
  { name: 'success', description: 'Explicit success state without errors.' },
  { name: 'dirty', description: 'Value differs from `defaultValue`.' },
  { name: 'pristine', description: 'Value matches `defaultValue`.' },
  { name: 'touched', description: 'User has blurred the control.' },
  {
    name: 'fullscreen',
    description: 'Expanded fullscreen dialog mode is active.',
  },
  {
    name: 'drag-over',
    description: 'Draggable text/file is hovering over the drop target.',
  },
];

/** Normalizes theme prop value, defaulting to `'auto'`. @exception default-path */
export function resolveTheme(value: string | undefined): WarTextAreaTheme {
  const norm = value?.trim().toLowerCase();
  if (norm && VALID_THEMES.has(norm)) return norm as WarTextAreaTheme;
  return 'auto';
}

/** Normalizes color-scale prop value, defaulting to `'auto'`. @exception default-path */
export function resolveColorScale(
  value: string | undefined,
): WarTextAreaColorScale {
  const norm = value?.trim().toLowerCase();
  if (norm && VALID_COLOR_SCALES.has(norm)) {
    return norm as WarTextAreaColorScale;
  }
  return 'auto';
}

/** Validates a CSS custom property name (`--*`). */
export function isSafeCssTokenName(name: string): boolean {
  return /^--[a-zA-Z0-9_-]{1,100}$/.test(name.trim());
}

/** Validates a CSS value for safe injection into custom properties. */
export function isSafeCssValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (/[\0\r\n;{}<>\\]/.test(trimmed)) return false;
  if (/(?:expression\s*\(|javascript:|@import|behavior\s*:)/i.test(trimmed)) {
    return false;
  }
  return true;
}

/** Normalizes a token object or JSON string into a safe custom-property dictionary. @exception default-path */
export function resolveTokenMap(
  input: Record<string, string> | string | undefined,
): Record<string, string> {
  if (!input) return {};
  let raw: unknown = input;
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return {};
    try {
      raw = JSON.parse(trimmed);
    } catch {
      return {};
    }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, string> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (typeof val !== 'string' && typeof val !== 'number') continue;
    const tokenName = key.trim();
    const tokenVal = String(val).trim();
    if (isSafeCssTokenName(tokenName) && isSafeCssValue(tokenVal)) {
      result[tokenName] = tokenVal;
    }
  }
  return result;
}

/** Format palette variables. @exception default-path */
function formatPaletteVariables(
  palette: Record<string, string>,
  prefix: string,
): string {
  const entries = Object.entries(palette).map(
    ([name, val]) => `${prefix}-${name}: ${val};`,
  );
  const surface = `var(${prefix}-surface)`;
  const onSurface = `var(${prefix}-on-surface)`;
  const primary = `var(${prefix}-primary)`;
  entries.push(
    `${prefix}-surface-subtle: color-mix(in srgb, ${onSurface} 4%, ${surface});`,
    `${prefix}-surface-elevated: ${surface};`,
    `${prefix}-surface-disabled: var(${prefix}-disabled);`,
    `${prefix}-on-surface-muted: color-mix(in srgb, ${onSurface} 72%, ${surface});`,
    `${prefix}-on-surface-disabled: var(${prefix}-on-disabled);`,
    `${prefix}-primary-hover: color-mix(in srgb, ${primary} 85%, ${onSurface});`,
  );
  return entries.join(' ');
}

/** Builds theme token CSS rules from `@warlockcode/warui-themes` without color literals. @exception default-path */
export function createThemeTokenCss(): string {
  const lightInternal = formatPaletteVariables(themes.light, '--_ta-theme');
  const darkInternal = formatPaletteVariables(themes.dark, '--_ta-theme');
  const hcInternal = formatPaletteVariables(
    themes['high-contrast'],
    '--_ta-theme',
  );
  const lightExplicit = formatPaletteVariables(themes.light, '--war-color');
  const darkExplicit = formatPaletteVariables(themes.dark, '--war-color');
  const hcExplicit = formatPaletteVariables(
    themes['high-contrast'],
    '--war-color',
  );
  const scaleVars = Object.entries(scales)
    .map(([name, val]) => `--_ta-scale-${name}: ${val};`)
    .join(' ');

  return [
    `:host { color-scheme: light dark; ${scaleVars} ${lightInternal} }`,
    `@media (prefers-color-scheme: dark) { :host(:not([theme='light']):not([theme='high-contrast']):not([scoped-theme='light']):not([scoped-theme='high-contrast'])) { ${darkInternal} } }`,
    `:host([theme='light']), :host([scoped-theme='light']:not([theme='dark']):not([theme='high-contrast'])) { color-scheme: light; ${lightInternal} ${lightExplicit} }`,
    `:host([theme='dark']), :host([scoped-theme='dark']:not([theme='light']):not([theme='high-contrast'])) { color-scheme: dark; ${darkInternal} ${darkExplicit} }`,
    `:host([theme='high-contrast']), :host([scoped-theme='high-contrast']:not([theme='light']):not([theme='dark'])) { color-scheme: dark; ${hcInternal} ${hcExplicit} }`,
  ].join('\n');
}
