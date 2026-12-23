/**
 * `<war-ui-config>` cascading configuration context for `<war-spinner>`.
 * Resolution order: instance prop/attribute -> nearest `<war-ui-config>` ->
 * outer `<war-ui-config>` -> global `WarUIConfig` -> built-in default.
 */

export interface WarSpinnerProviderValues {
  size?: string;
  variant?: string;
  color?: string;
  theme?: string;
  locale?: string;
  respectReducedMotion?: boolean;
  tagPrefix?: string;
  i18n: Readonly<Record<string, string>>;
}

const SPINNER_CONFIG_ATTRS = [
  'size',
  'variant',
  'color',
  'theme',
  'locale',
  'respect-reduced-motion',
  'i18n',
  'tag-prefix',
] as const;

const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of [...listeners]) listener();
}

const Base = globalThis.HTMLElement ?? (class {} as typeof HTMLElement);

/** Declarative configuration provider element (`<war-ui-config>`). */
export class WarSpinnerConfigElement extends Base {
  static readonly observedAttributes = [...SPINNER_CONFIG_ATTRS];

  private dictionary: Readonly<Record<string, string>> | undefined;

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

  set i18n(value: Readonly<Record<string, string>> | null | undefined) {
    this.dictionary = value ?? undefined;
    notify();
  }

  attributeChangedCallback(): void {
    notify();
  }

  connectedCallback(): void {
    notify();
  }

  disconnectedCallback(): void {
    notify();
  }
}

if (
  globalThis.customElements &&
  !globalThis.customElements.get('war-ui-config')
) {
  globalThis.customElements.define('war-ui-config', WarSpinnerConfigElement);
}

interface ConfigWatcher {
  listeners: Set<() => void>;
  observer: MutationObserver | undefined;
  observed: WeakSet<Element>;
  unsubscribeDirect: () => void;
}

const docWatchers = new WeakMap<Document, ConfigWatcher>();

/** Subscribes to `<war-ui-config>` changes across the document and Shadow DOM boundaries. */
export function watchSpinnerConfig(
  doc: Document | undefined,
  listener: () => void,
): () => void {
  if (!doc) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }
  let watcher = docWatchers.get(doc);
  if (!watcher) {
    watcher = createSpinnerDocWatcher(doc);
    docWatchers.set(doc, watcher);
  }
  watcher.listeners.add(listener);
  return () => {
    const current = docWatchers.get(doc);
    if (!current) return;
    current.listeners.delete(listener);
    if (current.listeners.size === 0) {
      current.observer?.disconnect();
      current.unsubscribeDirect();
      docWatchers.delete(doc);
    }
  };
}

function observeProvider(element: Element): void {
  const watcher = docWatchers.get(element.ownerDocument);
  if (!watcher?.observer || watcher.observed.has(element)) return;
  watcher.observed.add(element);
  watcher.observer.observe(element, {
    attributes: true,
    attributeFilter: [...SPINNER_CONFIG_ATTRS],
  });
}

function attrText(element: Element, name: string): string | undefined {
  return element.getAttribute(name)?.trim() || undefined;
}

/** Merges `<war-ui-config>` ancestors of `host` (crossing Shadow DOM boundaries), nearest winning key-by-key. */
export function spinnerProviderValues(host: Element): WarSpinnerProviderValues {
  const found: Element[] = [];
  let node: Node | null = host;
  while (node) {
    if (node.nodeType === 1 && (node as Element).localName === 'war-ui-config') {
      found.push(node as Element);
    }
    node = node.parentNode ?? (node as Partial<ShadowRoot>).host ?? null;
  }
  const merged: WarSpinnerProviderValues = { i18n: {} };
  const i18n: Record<string, string> = {};
  for (const element of [...found].reverse()) {
    observeProvider(element);
    merged.size = attrText(element, 'size') ?? merged.size;
    merged.variant = attrText(element, 'variant') ?? merged.variant;
    merged.color = attrText(element, 'color') ?? merged.color;
    merged.theme = attrText(element, 'theme') ?? merged.theme;
    merged.locale = attrText(element, 'locale') ?? merged.locale;
    merged.tagPrefix = attrText(element, 'tag-prefix') ?? merged.tagPrefix;
    const motion = attrText(element, 'respect-reduced-motion');
    if (motion !== undefined) merged.respectReducedMotion = motion !== 'false';
    const own = (element as Partial<WarSpinnerConfigElement>).i18n;
    if (own && typeof own === 'object') {
      for (const [key, value] of Object.entries(own)) {
        if (typeof value === 'string') i18n[key] = value;
      }
    } else {
      try {
        const raw = element.getAttribute('i18n');
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            for (const [key, value] of Object.entries(parsed)) {
              if (typeof value === 'string') i18n[key] = value;
            }
          }
        }
      } catch {
        // Ignore malformed JSON on provider i18n attribute.
      }
    }
  }
  return { ...merged, i18n };
}

/** Creates the watcher that fires the listeners when a config element changes. */
function createSpinnerDocWatcher(doc: Document): ConfigWatcher {
  const docListeners = new Set<() => void>();
  const fire = (): void => {
    for (const item of [...docListeners]) item();
  };
  listeners.add(fire);
  let observer: MutationObserver | undefined;
  if (typeof MutationObserver === 'function' && doc.documentElement) {
    observer = new MutationObserver((records) => {
      for (const record of records) {
        if (
          record.type === 'attributes' &&
          record.target instanceof Element &&
          record.target.localName === 'war-ui-config'
        ) {
          fire();
          return;
        }
      }
    });
    observer.observe(doc.documentElement, {
      attributes: true,
      attributeFilter: [...SPINNER_CONFIG_ATTRS],
      subtree: true,
    });
  }
  return {
    listeners: docListeners,
    observer,
    observed: new WeakSet<Element>(),
    unsubscribeDirect: () => {
      listeners.delete(fire);
    },
  };
}
