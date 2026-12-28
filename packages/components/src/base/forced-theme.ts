import type { ReactiveElement } from 'lit';
import {
  getThemeDeclarations,
  resolveTheme,
  type ResolvedTheme,
} from './theme-scope.js';

/** One sheet per theme, shared by every element. */
const sheets: Record<string, CSSStyleSheet> = {};

/** Important declarations also win over the more specific dark system rule. */
function createSheet(theme: ResolvedTheme): CSSStyleSheet {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`:host{${getThemeDeclarations(theme)}}`);
  return sheet;
}

/**
 * Sets the fallback colours of a theme that `theme` or a themed ancestor asks
 * for, and removes them when the system scheme decides again. Colour tokens
 * the page defines still win.
 */
function applyForcedTheme(
  host: ReactiveElement & { theme: 'auto' | ResolvedTheme },
): void {
  const root = host.renderRoot as ShadowRoot;
  const adopted = root.adoptedStyleSheets;
  if (!adopted) return;
  const theme = resolveTheme(host, host.theme, false);
  const sheet =
    theme === resolveTheme(host, host.theme, true)
      ? (sheets[theme] ??= createSheet(theme))
      : undefined;
  const own = Object.values(sheets);
  const current = adopted.find((candidate) => own.includes(candidate));
  if (current === sheet) return;
  const kept = adopted.filter((candidate) => candidate !== current);
  root.adoptedStyleSheets = sheet ? [...kept, sheet] : kept;
}

/**
 * Keeps the forced colours of an element up to date: after each render, and
 * when the page or a section switches its theme while the element is there.
 */
export function setForcedThemeUpdates(
  host: ReactiveElement & { theme: 'auto' | ResolvedTheme },
): void {
  let observer: MutationObserver;
  host.addController({
    hostConnected: () => {
      observer = new MutationObserver(() => host.requestUpdate());
      // Ancestors only, across shadow roots: the host's own attributes are
      // styled by CSS, and it may write them while rendering.
      for (
        let node: Node | null = host.parentNode;
        node;
        node = node.parentNode ?? (node as ShadowRoot).host
      )
        observer.observe(node, {
          attributeFilter: ['data-theme', 'data-war-theme'],
        });
      // A move can put the element in a section with another theme.
      host.requestUpdate();
    },
    hostDisconnected: () => observer.disconnect(),
    hostUpdated: () => applyForcedTheme(host),
  });
}
