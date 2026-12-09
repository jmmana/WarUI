/** Theming helpers for WarPinInput. Colours are only theme tokens or system colours. */
import {
  contrastRatio,
  parseBrandColor,
} from '../icon-button/icon-button-theme.js';

export const PIN_INPUT_TOKENS = [
  '--war-pin-input-cell-size',
  '--war-pin-input-gap',
  '--war-pin-input-radius',
  '--war-pin-input-background',
  '--war-pin-input-color',
  '--war-pin-input-border-color',
  '--war-pin-input-font-family',
  '--war-pin-input-font-scale',
  '--war-pin-input-group-1',
  '--war-pin-input-group-2',
] as const;

export const PIN_INPUT_PARTS = [
  'base',
  'group',
  'cell',
  'separator',
  'toggle',
  'message',
  'resend',
  'alternative',
  'text',
  'tooltip',
  'paste',
  'clear',
] as const;

export const PIN_INPUT_STATES = [
  'empty',
  'partial',
  'complete',
  'verifying',
  'success',
  'error',
] as const;

export interface PinInputTheme {
  tokens: Record<string, string>;
  /** Best contrast of the brand colour against white or black, if parseable. */
  contrast: number | undefined;
  pass: boolean;
  css: string;
}

/** Builds plain tokens from a brand colour, radius and font, and checks contrast. */
export function createPinInputTheme(brand: {
  color: string;
  radius?: string;
  font?: string;
}): PinInputTheme {
  const rgb = parseBrandColor(brand.color);
  const contrast = rgb
    ? Math.max(
        contrastRatio(rgb, [255, 255, 255]),
        contrastRatio(rgb, [0, 0, 0]),
      )
    : undefined;
  const tokens: Record<string, string> = {
    '--war-pin-input-border-color': brand.color,
    '--war-color-focus-ring': brand.color,
  };
  if (brand.radius) tokens['--war-pin-input-radius'] = brand.radius;
  if (brand.font) tokens['--war-pin-input-font-family'] = brand.font;
  const css = `war-pin-input {\n${Object.entries(tokens)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n')}\n}`;
  return { tokens, contrast, pass: (contrast ?? 0) >= 4.5, css };
}

/** Writes tokens on a scope (nearest scope wins by inheritance); returns the undo function. */
export function applyPinInputTheme(
  scope: HTMLElement,
  tokens: Record<string, string>,
): () => void {
  for (const [name, value] of Object.entries(tokens))
    scope.style.setProperty(name, value);
  return () => {
    for (const name of Object.keys(tokens)) scope.style.removeProperty(name);
  };
}

/** Current token values of an element as CSS or JSON. */
export function exportPinInputTokens(
  element: Element,
  format: 'css' | 'json' = 'css',
): string {
  const computed = element.ownerDocument.defaultView?.getComputedStyle(element);
  const entries = PIN_INPUT_TOKENS.map(
    (name) => [name, computed?.getPropertyValue(name).trim() ?? ''] as const,
  );
  if (format === 'json') return JSON.stringify(Object.fromEntries(entries));
  return `war-pin-input {\n${entries
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n')}\n}`;
}
