import { registerDataViewFeatures } from './features.js';
import type { WarDataViewTheme } from './themetokens.js';

export const LAYER_ORDER = [
  'base',
  'theme',
  'states',
  'parts',
  'motion',
  'user',
];

interface LayerHost extends HTMLElement {
  theme?: WarDataViewTheme;
  readonly shadowRoot: ShadowRoot | null;
}

/** Wraps built-in CSS in a documented layer; layers: false ships the unlayered variant. */
export function layerCss(host: LayerHost, layer: string, css: string): string {
  const options = host.theme;
  if (options?.layers === false) return css;
  const name = options?.layerName ?? 'war';
  const order = LAYER_ORDER.map((part) => `${name}.${part}`).join(',');
  return `@layer ${order};@layer ${name}.${layer}{${css}}`;
}

/** Stylesheet audit: styles outside a layer and !important declarations. */
export function auditLayers(host: LayerHost): {
  styles: number;
  unlayered: number;
  important: number;
} {
  const sheets = [
    ...(host.shadowRoot?.querySelectorAll(
      'style[data-war-theme-sheet],style[data-war-hc],style[data-war-states],style[data-war-skeleton],style[data-war-motion-sheet],style[data-war-part-styles]',
    ) ?? []),
  ];
  let unlayered = 0;
  let important = 0;
  for (const sheet of sheets) {
    const text = sheet.textContent ?? '';
    if (!/@layer\s+[\w.-]+\s*\{/.test(text)) unlayered++;
    important += (text.match(/!important/g) ?? []).length;
  }
  return { styles: sheets.length, unlayered, important };
}

registerDataViewFeatures({ layerCss, auditLayers });
