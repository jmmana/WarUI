import { layerCss } from './themelayers.js';
import { registerDataViewFeatures } from './features.js';

interface HcHost extends HTMLElement {
  readonly shadowRoot: ShadowRoot | null;
}

/** Non-colour cues for the high-contrast theme and the forced-colors emulation. */
const CUES = `
  [data-war-row]{border:var(--war-dv-border-width,2px) solid}
  [data-war-row]:hover{text-decoration:underline;font-weight:600}
  [data-war-row]:focus-visible,[data-war-container]:focus-visible{outline:var(--war-dv-focus-ring-width,3px) solid;outline-offset:2px}
  [data-war-row][aria-selected='true']{outline:3px double;outline-offset:-3px}
  [data-war-row][aria-selected='true']::before{content:'\\2713 ';font-weight:700}
  [data-war-row][aria-disabled='true']{border-style:dashed;text-decoration:line-through}
  [role='columnheader'][aria-sort='ascending']::after{content:' \\25B2'}
  [role='columnheader'][aria-sort='descending']::after{content:' \\25BC'}
  svg{fill:currentColor;stroke:currentColor}
`;

export const HC_CSS = [
  ":host([data-war-theme='high-contrast'])",
  ":host([data-war-forced='emulated'])",
]
  .map((selector) =>
    CUES.replace(/^\s+(\S)/gm, (_, first: string) => `${selector} ${first}`),
  )
  .join('');

export function syncHighContrast(host: HcHost): void {
  const root = host.shadowRoot;
  if (!root || root.querySelector('style[data-war-hc]')) return;
  const style = document.createElement('style');
  style.setAttribute('data-war-hc', '');
  style.textContent = layerCss(host, 'theme', HC_CSS);
  root.append(style);
}

function luminance(hex: string): number {
  const value = hex.replace('#', '');
  const full =
    value.length === 3 ? [...value].map((c) => c + c).join('') : value;
  const channels = [0, 2, 4].map((offset) => {
    const unit = parseInt(full.slice(offset, offset + 2), 16) / 255;
    return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

/** WCAG contrast ratio between two hex colours. */
export function contrastRatio(foreground: string, background: string): number {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

registerDataViewFeatures({ syncHighContrast, contrastRatio });
