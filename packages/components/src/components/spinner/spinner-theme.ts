/** Values of the `theme` attribute: follow the surroundings, or force one scheme. */
export const SPINNER_THEMES = ['auto', 'light', 'dark'] as const;
export type WarSpinnerTheme = (typeof SPINNER_THEMES)[number];

/** Scheme requested by an ancestor and the mechanism that asked for it. */
export interface AncestorTheme {
  scheme: 'light' | 'dark';
  /**
   * `war` is the WarUI `data-war-theme` attribute, which the token sheet already
   * understands. `bridge` is `data-theme` or a `.dark` / `.light` class (Tailwind,
   * next-themes), which the spinner maps onto the WarUI tokens itself.
   */
  source: 'war' | 'bridge';
}

function parentOf(node: Node): Node | null {
  const root = node as Partial<ShadowRoot>;
  return node.parentNode ?? root.host ?? null;
}

function schemeOf(value: string | null): 'light' | 'dark' | undefined {
  const normal = value?.trim().toLowerCase();
  return normal === 'dark' || normal === 'light' ? normal : undefined;
}

/** First ancestor (crossing shadow roots) that asks for a colour scheme. */
export function ancestorTheme(host: Element): AncestorTheme | undefined {
  for (let node = parentOf(host); node; node = parentOf(node)) {
    if (node.nodeType !== 1) continue;
    const element = node as Element;
    const war = element.getAttribute('data-war-theme');
    if (war !== null)
      return { scheme: schemeOf(war) ?? 'light', source: 'war' };
    const attribute = schemeOf(element.getAttribute('data-theme'));
    if (attribute) return { scheme: attribute, source: 'bridge' };
    if (element.classList.contains('dark'))
      return { scheme: 'dark', source: 'bridge' };
    if (element.classList.contains('light'))
      return { scheme: 'light', source: 'bridge' };
  }
  return undefined;
}

/** Normalises the `theme` attribute; unknown values mean `auto`. */
export function parseTheme(value: unknown): WarSpinnerTheme {
  return (SPINNER_THEMES as readonly unknown[]).includes(value)
    ? (value as WarSpinnerTheme)
    : 'auto';
}

/**
 * Colour scheme a spinner renders in. Explicit `light` and `dark` win; `auto`
 * follows the nearest ancestor and then the operating system preference.
 */
export function resolveScheme(
  host: Element,
  theme: WarSpinnerTheme,
  prefersDark: boolean,
): { scheme: 'light' | 'dark'; source: 'explicit' | 'war' | 'bridge' | 'system' } {
  if (theme !== 'auto') return { scheme: theme, source: 'explicit' };
  const found = ancestorTheme(host);
  if (found) return found;
  return { scheme: prefersDark ? 'dark' : 'light', source: 'system' };
}

interface Watcher {
  listeners: Set<() => void>;
  observer: MutationObserver | undefined;
  query: MediaQueryList | undefined;
  notify: () => void;
}

const watchers = new WeakMap<Document, Watcher>();

/**
 * Calls `listener` when the page theme may have changed: attributes or classes
 * of any element in the document, or the system colour scheme. One observer
 * per document is shared by every spinner and released with the last one.
 */
export function watchTheme(doc: Document, listener: () => void): () => void {
  let watcher = watchers.get(doc);
  if (!watcher) {
    const listeners = new Set<() => void>();
    const created: Watcher = {
      listeners,
      observer: undefined,
      query: undefined,
      notify: () => {
        for (const item of [...listeners]) item();
      },
    };
    if (typeof MutationObserver === 'function' && doc.documentElement) {
      created.observer = new MutationObserver(created.notify);
      created.observer.observe(doc.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-theme', 'data-war-theme'],
        subtree: true,
      });
    }
    created.query =
      doc.defaultView?.matchMedia?.('(prefers-color-scheme: dark)') ?? undefined;
    created.query?.addEventListener?.('change', created.notify);
    watchers.set(doc, created);
    watcher = created;
  }
  const current = watcher;
  current.listeners.add(listener);
  return () => {
    current.listeners.delete(listener);
    if (current.listeners.size > 0) return;
    current.observer?.disconnect();
    current.query?.removeEventListener?.('change', current.notify);
    watchers.delete(doc);
  };
}
