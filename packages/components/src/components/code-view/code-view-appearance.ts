import type { CodeViewHost } from './code-view-host.js';
import { brandThemes, cssLength } from './code-view-constants.js';

/** Applies a registered brand theme, the font size and the tab size with CSSOM (no style attribute). */
export function applyTheme(host: CodeViewHost): void {
  // A server render has no CSSOM; the client applies the styles when it hydrates.
  if (!host.style) return;
  for (const k of host.appliedTheme) host.style.removeProperty(k);
  host.appliedTheme = [];
  const tokens = brandThemes.get(host.theme) ?? {};
  for (const [k, v] of Object.entries(tokens)) {
    host.style.setProperty(k, v);
    host.appliedTheme.push(k);
  }
  const size = host.fontSize.trim();
  if (size && cssLength.test(size)) {
    host.style.setProperty('--war-code-view-font-size', size);
    host.appliedTheme.push('--war-code-view-font-size');
  }
  const tab = Math.floor(Number(host.tabSize));
  if (tab >= 1 && tab <= 16 && tab !== 4) {
    host.style.setProperty('--war-code-view-tab-size', String(tab));
    host.appliedTheme.push('--war-code-view-tab-size');
  }
}

/** Apply sizes for the code view. */
export function applySizes(host: CodeViewHost): void {
  // A server render has no CSSOM; the client applies the styles when it hydrates.
  if (!host.style) return;
  const set = (name: string, value: string): void => {
    if (value && cssLength.test(value.trim()))
      host.style.setProperty(name, value.trim());
    else host.style.removeProperty(name);
  };
  set('--war-code-view-max-height', host.maxHeight);
  set('--war-code-view-height', host.height);
}
