import type { ReactiveElement } from 'lit';
import {
  getThemeDeclarations,
  resolveTheme,
  type ResolvedTheme,
} from './theme-scope.js';
import { setThemeWatch } from './theme-watch.js';

const forcedSheets = new Map<ResolvedTheme, CSSStyleSheet>();

/**
 * One sheet per theme, shared by every element. Its declarations are important
 * so they also win over the dark system rule, which is more specific.
 */
function getForcedSheet(theme: ResolvedTheme): CSSStyleSheet {
  let sheet = forcedSheets.get(theme);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(`:host{${getThemeDeclarations(theme)}}`);
    forcedSheets.set(theme, sheet);
  }
  return sheet;
}

/**
 * Sets the fallback colours of a theme that `theme` or a themed ancestor asks
 * for, and removes them when the system scheme decides again. Colour tokens
 * the page defines still win.
 */
function applyForcedTheme(
  host: Element,
  root: ShadowRoot,
  theme: 'auto' | ResolvedTheme,
): void {
  const adopted = root.adoptedStyleSheets;
  if (!adopted) return;
  const light = resolveTheme(host, theme, false);
  const forced = light === resolveTheme(host, theme, true);
  try {
    const sheet = forced ? getForcedSheet(light) : undefined;
    const own = new Set(forcedSheets.values());
    const current = adopted.find((candidate) => own.has(candidate));
    if (current === sheet) return;
    const kept = adopted.filter((candidate) => !own.has(candidate));
    root.adoptedStyleSheets = sheet ? [...kept, sheet] : kept;
  } catch {
    /* styling is optional */
  }
}

/**
 * Keeps the forced colours of an element up to date: after each render, and
 * when the page or a section switches its theme while the element is there.
 */
export function setForcedThemeUpdates(
  host: ReactiveElement & { theme: 'auto' | ResolvedTheme },
): void {
  let stopWatching: (() => void) | undefined;
  host.addController({
    hostConnected: () => {
      stopWatching = setThemeWatch(host, () => host.requestUpdate());
      // A move can put the element in a section with another theme.
      host.requestUpdate();
    },
    hostDisconnected: () => stopWatching?.(),
    hostUpdated: () =>
      applyForcedTheme(host, host.renderRoot as ShadowRoot, host.theme),
  });
}
