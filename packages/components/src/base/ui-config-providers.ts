/**
 * What a component reads from the `<war-ui-config>` elements above it, without
 * the element itself: `rating/rating-config` defines it and re-exports this.
 */
export interface WarRatingProviderValues {
  theme?: string;
  density?: string;
  locale?: string;
  respectReducedMotion?: boolean;
  i18n: Readonly<Record<string, string>>;
}

const listeners = new Set<() => void>();

/**
 * Tells the subscribers that a setting changed.
 * @exception sync-public-contract: called only by the WarUIConfigElement i18n setter, attributeChangedCallback, connectedCallback and disconnectedCallback, which the browser and apps run synchronously.
 */
export function emitUiConfigChange(): void {
  for (const listener of [...listeners]) listener();
}

/** Calls `listener` whenever a `<war-ui-config>` changes; returns the stop function. @exception default-path */
export function syncUiConfig(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** True inside a `<war-ui-config>`, also across shadow roots. @exception default-path */
export function isInUiConfig(node: Element): boolean {
  if (node.closest('war-ui-config')) return true;
  const outer = (node.getRootNode() as Partial<ShadowRoot>).host;
  return !!outer && isInUiConfig(outer);
}

/** The message overrides of a provider, also before it is defined. @exception default-path */
export function getUiConfigMessages(
  element: Element & { i18n?: unknown },
): Readonly<Record<string, string>> {
  try {
    const own: unknown =
      element.i18n ?? JSON.parse(element.getAttribute('i18n') ?? '{}');
    return own && typeof own === 'object'
      ? (own as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

/** Merges the `<war-ui-config>` ancestors of `host`, the nearest one winning key by key. @exception default-path */
export function getRatingProviderValues(host: Element): WarRatingProviderValues {
  const found: Element[] = [];
  let node: Node | null = host;
  while (node) {
    if (node.nodeType === 1 && (node as Element).localName === 'war-ui-config')
      found.push(node as Element);
    node = node.parentNode ?? (node as Partial<ShadowRoot>).host ?? null;
  }
  const merged: WarRatingProviderValues = { i18n: {} };
  const i18n: Record<string, string> = {};
  for (const element of [...found].reverse()) {
    merged.theme = element.getAttribute('theme')?.trim() || merged.theme;
    merged.density = element.getAttribute('density')?.trim() || merged.density;
    merged.locale = element.getAttribute('locale')?.trim() || merged.locale;
    const motion =
      element.getAttribute('respect-reduced-motion')?.trim() || undefined;
    if (motion !== undefined) merged.respectReducedMotion = motion !== 'false';
    for (const [key, value] of Object.entries(getUiConfigMessages(element)))
      if (typeof value === 'string') i18n[key] = value;
  }
  return { ...merged, i18n };
}
