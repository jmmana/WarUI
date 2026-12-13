import { registerDataViewFeatures } from './features.js';
import type { WarDataViewTheme } from './themetokens.js';

interface ScopeHost extends HTMLElement {
  theme?: WarDataViewTheme;
  readonly shadowRoot: ShadowRoot | null;
}

const REGION_SELECTORS: Record<string, string> = {
  header: "[part~='header'],[role='columnheader']",
  footer: "[part~='footer']",
  pinnedStart: "[data-region='pinned-start']",
  pinnedEnd: "[data-region='pinned-end']",
};

const regionNames = new WeakMap<Element, string[]>();

/** Applies regionTokens to their regions, and inherits an ancestor theme when asked. */
export function syncScope(host: ScopeHost): void {
  const theme = host.theme;
  const root = host.shadowRoot;
  if (theme?.inheritTheme && !theme.mode) {
    const ancestor = host.parentElement?.closest('[data-war-theme]');
    const value = ancestor?.getAttribute('data-war-theme');
    if (value) host.setAttribute('data-war-theme', value);
  }
  if (!root) return;
  for (const [region, selector] of Object.entries(REGION_SELECTORS)) {
    const tokens = theme?.regionTokens?.[region];
    for (const element of root.querySelectorAll<HTMLElement>(selector)) {
      for (const property of regionNames.get(element) ?? [])
        if (!(tokens && property.slice(9) in tokens))
          element.style.removeProperty(property);
      const names: string[] = [];
      for (const [name, value] of Object.entries(tokens ?? {})) {
        if (!/^[a-z][a-z-]*$/.test(name)) continue;
        element.style.setProperty(`--war-dv-${name}`, value);
        names.push(`--war-dv-${name}`);
      }
      regionNames.set(element, names);
    }
  }
}

/** Mounts an overlay under the instance's portal container, carrying its theme. */
export function portalTarget(
  host: ScopeHost,
  overlay: HTMLElement,
): HTMLElement {
  const container = host.theme?.portalContainer ?? document.body;
  const resolved = host.getAttribute('data-war-theme');
  if (resolved) overlay.setAttribute('data-war-theme', resolved);
  for (let i = 0; i < host.style.length; i++) {
    const property = host.style.item(i);
    if (property.startsWith('--war-dv-'))
      overlay.style.setProperty(
        property,
        host.style.getPropertyValue(property),
      );
  }
  container.append(overlay);
  return overlay;
}

registerDataViewFeatures({ syncScope, portalTarget });
