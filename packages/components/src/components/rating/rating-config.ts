/**
 * `<war-ui-config>`: a provider element whose attributes become the defaults of
 * every `<war-rating>` inside it. Precedence for a rating: its own property,
 * the nearest provider, a farther provider, the global `WarUIConfig`, then the
 * built-in default.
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
 * @exception sync-public-contract: called only by the public i18n setter and attributeChangedCallback of war-ui-config, which are synchronous.
 */
function notify(): void {
  for (const listener of [...listeners]) listener();
}

/** Calls `listener` whenever a `<war-ui-config>` changes; returns the stop function. @exception default-path */
export function subscribeRatingConfig(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const Base = globalThis.HTMLElement ?? (class {} as typeof HTMLElement);

export class WarUIConfigElement extends Base {
  static readonly observedAttributes = [
    'theme',
    'density',
    'locale',
    'respect-reduced-motion',
    'i18n',
    'position',
    'elevate-on-scroll',
    'glass-on-scroll',
  ];

  private dictionary: Readonly<Record<string, string>> | undefined;

  /**
   * Message overrides; the `i18n` attribute accepts the same shape as JSON.
   * @exception sync-public-contract: public property WarUIConfigElement.i18n is read synchronously by ratings.
   */
  get i18n(): Readonly<Record<string, string>> {
    if (this.dictionary) return this.dictionary;
    try {
      const parsed: unknown = JSON.parse(this.getAttribute('i18n') ?? '{}');
      return parsed && typeof parsed === 'object'
        ? (parsed as Record<string, string>)
        : {};
    } catch {
      return {};
    }
  }

  /**
   * Sets the message overrides of the config element.
   * @exception sync-public-contract: public property WarUIConfigElement.i18n is set by apps before ratings render.
   */
  set i18n(value: Readonly<Record<string, string>> | null | undefined) {
    this.dictionary = value ?? undefined;
    notify();
  }

  /**
   * Tells the subscribers that an attribute changed.
   * @exception sync-public-contract: browser custom element callback attributeChangedCallback runs on the attribute change.
   */
  attributeChangedCallback(): void {
    notify();
  }

  /**
   * Tells the subscribers that the element connected.
   * @exception sync-public-contract: browser custom element callback connectedCallback runs on connect.
   */
  connectedCallback(): void {
    notify();
  }

  /**
   * Tells the subscribers that the element disconnected.
   * @exception sync-public-contract: browser custom element callback disconnectedCallback runs on disconnect.
   */
  disconnectedCallback(): void {
    notify();
  }
}

if (
  globalThis.customElements &&
  !globalThis.customElements.get('war-ui-config')
)
  globalThis.customElements.define('war-ui-config', WarUIConfigElement);

/**
 * Reads a trimmed attribute of the config element.
 * @exception sync-public-contract: called only by the config reader that ratings call synchronously at render.
 */
function text(element: Element, name: string): string | undefined {
  return element.getAttribute(name)?.trim() || undefined;
}

/** Merges the `<war-ui-config>` ancestors of `host`, the nearest one winning key by key. @exception default-path */
export function ratingProviderValues(host: Element): WarRatingProviderValues {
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
    merged.theme = text(element, 'theme') ?? merged.theme;
    merged.density = text(element, 'density') ?? merged.density;
    merged.locale = text(element, 'locale') ?? merged.locale;
    const motion = text(element, 'respect-reduced-motion');
    if (motion !== undefined) merged.respectReducedMotion = motion !== 'false';
    const own = (element as WarUIConfigElement).i18n;
    if (own && typeof own === 'object')
      for (const [key, value] of Object.entries(own))
        if (typeof value === 'string') i18n[key] = value;
  }
  return { ...merged, i18n };
}
