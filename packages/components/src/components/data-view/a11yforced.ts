import { registerDataViewFeatures } from './features.js';

interface ForcedHost extends HTMLElement {
  readonly shadowRoot: ShadowRoot | null;
}

/**
 * Forced-colors rules. No colour is named: borders and outlines default to
 * the text colour, which the user agent maps to a system colour.
 */
export const FORCED_CSS = `
@media (forced-colors: active){
  [data-war-row]{border:1px solid;forced-color-adjust:auto}
  [data-war-row]:focus-visible,[data-war-container]:focus-visible{outline:var(--war-focus-ring-width,2px) solid;outline-offset:var(--war-focus-ring-offset,2px);box-shadow:none}
  [data-war-row][aria-selected='true']{outline:var(--war-selected-indicator,2px) solid;outline-offset:-2px}
  [data-war-row][aria-selected='true']::after{content:'\\2713';position:absolute;inset-block-start:4px;inset-inline-end:4px}
  [data-war-row][aria-disabled='true']{border-style:dashed}
  [data-war-row][data-media],[data-war-row] [part~='content']{background-clip:padding-box}
  svg{forced-color-adjust:auto}
  [role='columnheader'][aria-sort]::after{content:attr(aria-sort)}
}
`;

export function syncForced(host: ForcedHost): void {
  const root = host.shadowRoot;
  if (!root || root.querySelector('style[data-war-forced]')) return;
  const style = document.createElement('style');
  style.setAttribute('data-war-forced', '');
  style.textContent = FORCED_CSS;
  root.append(style);
}

registerDataViewFeatures({ syncForced: syncForced });
