export type WarAccordionIconStyle = 'chevron' | 'plus-minus' | 'none' | 'custom';

type SlotRenderer = import('./war-accordion-item.js').WarAccordionSlotRenderer;

type SlotContext = import('./war-accordion-item.js').WarAccordionSlotContext;


/** Typed indicator renderer; the glyph sits in the aria-hidden indicator so ARIA never changes. */
export function getAccordionIndicatorRenderer(
  style: WarAccordionIconStyle,
  custom?: (context: SlotContext) => string,
): SlotRenderer | undefined {
  switch (style) {
    case 'chevron': return ({ expanded }) => (expanded ? '▴' : '▾');
    case 'plus-minus': return ({ expanded }) => (expanded ? '−' : '+');
    case 'custom': return custom ? (context) => custom(context) : undefined;
    default: return () => '';
  }
}


/** Header renderer that reads a typed field from the item data (for example a count). */
export function getAccordionHeaderRenderer<TItem extends { value: string; header: string }>(
  items: readonly TItem[],
  label: (item: TItem, context: SlotContext) => string,
): SlotRenderer {
  return (context) => {
    const item = items.find((candidate) => candidate.value === context.itemValue);
    return item ? label(item, context) : '';
  };
}


export interface WarAccordionTokenSpec { name: string; kind: 'color' | 'length' | 'time' | 'any'; fallback: string }

/** Tokens the playground edits; values are CSS strings, never hard-coded colours. */
export const WAR_ACCORDION_THEME_TOKENS: readonly WarAccordionTokenSpec[] = [
  { name: '--war-accordion-accent', kind: 'color', fallback: 'var(--war-color-accent)' },
  { name: '--war-accordion-item-hover', kind: 'color', fallback: 'transparent' },
  { name: '--war-accordion-item-border', kind: 'any', fallback: '1px solid var(--war-color-border)' },
  { name: '--war-accordion-item-radius', kind: 'length', fallback: '0' },
  { name: '--war-accordion-pad-block', kind: 'length', fallback: 'var(--war-space-sm)' },
  { name: '--war-accordion-pad-inline', kind: 'length', fallback: 'var(--war-space-md)' },
  { name: '--war-accordion-duration', kind: 'time', fallback: '200ms' },
];

export type WarAccordionThemeValues = Record<string, string>;


/** Returns an error message when the token is unknown or the value has the wrong kind, otherwise undefined. */
export function getValidateAccordionToken(name: string, value: string): string | undefined {
  const spec = WAR_ACCORDION_THEME_TOKENS.find((t) => t.name === name);
  if (!spec) return `Unknown token ${name}`;
  const v = value.trim();
  if (!v) return `${name} needs a value`;
  if (v.startsWith('var(') || v === 'inherit' || v === 'initial') return undefined;
  if (spec.kind === 'length' && !/^-?\d*\.?\d+(px|rem|em|%|ch|vw|vh)$|^0$/.test(v)) return `${name} expects a length, got "${v}"`;
  if (spec.kind === 'time' && !/^\d*\.?\d+(ms|s)$/.test(v)) return `${name} expects a duration, got "${v}"`;
  return undefined;
}


/** Applies tokens as custom properties on the element; invalid entries are returned, never applied. */
export function applyAccordionTokens(accordion: HTMLElement, tokens: WarAccordionThemeValues): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const spec of WAR_ACCORDION_THEME_TOKENS) accordion.style.removeProperty(spec.name);
  for (const [name, value] of Object.entries(tokens)) {
    const error = getValidateAccordionToken(name, value);
    if (error) errors[name] = error;
    else accordion.style.setProperty(name, value);
  }
  return errors;
}


export type WarAccordionTokenFormat = 'css' | 'json' | 'ts';

export interface WarAccordionTokenExportOptions { format: WarAccordionTokenFormat; scope?: string }


/** Serializes valid tokens; the scope is a selector (":root" for global, a class otherwise). */
export function getExportAccordionTokens(tokens: WarAccordionThemeValues, { format, scope = ':root' }: WarAccordionTokenExportOptions): string {
  const valid = Object.entries(tokens).filter(([k, v]) => getValidateAccordionToken(k, v) === undefined).sort(([a], [b]) => a.localeCompare(b));
  if (format === 'json') return JSON.stringify(Object.fromEntries(valid), null, 2);
  if (format === 'ts')
    return `import type { WarAccordionThemeValues } from '@warlockcode/warui';\n\nexport const accordionTheme: WarAccordionThemeValues = ${JSON.stringify(Object.fromEntries(valid), null, 2)};\n`;
  return `${scope} {\n${valid.map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}\n`;
}


/** Parses exported JSON; rejects unknown or invalid tokens with a readable error and never applies a partial result. */
export function getImportAccordionTokens(json: string): { tokens: WarAccordionThemeValues; errors: string[] } {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return { tokens: {}, errors: ['Invalid JSON'] };
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return { tokens: {}, errors: ['Expected an object of tokens'] };
  const tokens: WarAccordionThemeValues = {};
  const errors: string[] = [];
  for (const [name, value] of Object.entries(data)) {
    const error = typeof value === 'string' ? getValidateAccordionToken(name, value) : `${name} must be a string`;
    if (error) errors.push(error);
    else tokens[name] = value as string;
  }
  return errors.length ? { tokens: {}, errors } : { tokens, errors };
}
export { getAccordionIndicatorRenderer as accordionIndicatorRenderer };
export { getAccordionHeaderRenderer as accordionHeaderRenderer };
export { getValidateAccordionToken as validateAccordionToken };
export { getExportAccordionTokens as exportAccordionTokens };
export { getImportAccordionTokens as importAccordionTokens };
