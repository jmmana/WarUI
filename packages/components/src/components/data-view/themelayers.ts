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

const built = new WeakMap<HTMLElement, Map<string, string>>();

/** Stylesheet audit: styles outside a layer and !important declarations. */
export function auditLayers(host: LayerHost): {
  styles: number;
  unlayered: number;
  important: number;
} {
  const texts = [...(built.get(host)?.values() ?? [])];
  for (const sheet of host.shadowRoot?.querySelectorAll(
    'style[data-war-theme-custom],style[data-war-part-styles]',
  ) ?? [])
    texts.push(sheet.textContent ?? '');
  let unlayered = 0;
  let important = 0;
  for (const text of texts) {
    if (!/@layer\s+[\w.-]+\s*\{/.test(text)) unlayered++;
    important += (text.match(/!important/g) ?? []).length;
  }
  return { styles: texts.length, unlayered, important };
}

const installed = new WeakMap<HTMLElement, Set<string>>();

/** Installs a built-in sheet by the configured strategy: style (nonce), constructable, link or none. */
export function installStyle(
  host: LayerHost,
  attr: string,
  layer: string,
  css: string,
): void {
  const root = host.shadowRoot;
  if (!root) return;
  const done = installed.get(host) ?? new Set<string>();
  installed.set(host, done);
  const text = layerCss(host, layer, css);
  const book = built.get(host) ?? new Map<string, string>();
  built.set(host, book);
  book.set(attr, text);
  const strategy = host.theme?.styleStrategy ?? 'style';
  if (strategy === 'none' || done.has(attr)) return;
  const adopted = root as ShadowRoot & { adoptedStyleSheets?: CSSStyleSheet[] };
  if (strategy === 'constructable' && adopted.adoptedStyleSheets) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(text);
    adopted.adoptedStyleSheets = [...adopted.adoptedStyleSheets, sheet];
    done.add(attr);
    return;
  }
  if (strategy === 'link' && host.theme?.stylesheetHref) {
    if (!root.querySelector('link[data-war-link]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = host.theme.stylesheetHref;
      link.setAttribute('data-war-link', '');
      if (host.theme.styleNonce) link.nonce = host.theme.styleNonce;
      root.append(link);
    }
    done.add(attr);
    return;
  }
  const style = document.createElement('style');
  style.setAttribute(attr, '');
  if (host.theme?.styleNonce) style.nonce = host.theme.styleNonce;
  style.textContent = text;
  root.append(style);
  done.add(attr);
}

/** Adopts every built-in sheet of the host into another shadow root. */
export function adoptStyles(host: LayerHost, target: ShadowRoot): number {
  const sheets = [...(built.get(host)?.values() ?? [])].map((text) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(text);
    return sheet;
  });
  const adopted = target as ShadowRoot & {
    adoptedStyleSheets?: CSSStyleSheet[];
  };
  if (adopted.adoptedStyleSheets)
    adopted.adoptedStyleSheets = [...adopted.adoptedStyleSheets, ...sheets];
  return sheets.length;
}

registerDataViewFeatures({ layerCss, auditLayers, installStyle, adoptStyles });
