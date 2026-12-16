import { loadClassFeature, type WarFeatures } from '../../base/features.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  isPlainObject,
  parseJsonAttr,
  type WarButtonBreakpointMap,
  type WarButtonBreakpoints,
  type WarButtonContentAlign,
  type WarButtonDensity,
  type WarButtonHitArea,
  type WarButtonHitAreaPointer,
  type WarButtonOverflow,
  type WarButtonShape,
  type WarButtonSize,
} from './button-layout.js';

export interface WarButtonConfigDefaults {
  size?: WarButtonSize;
  density?: WarButtonDensity | WarButtonBreakpointMap<WarButtonDensity>;
  shape?: WarButtonShape | WarButtonBreakpointMap<WarButtonShape>;
  hitArea?: WarButtonHitArea;
  hitAreaPointer?: WarButtonHitAreaPointer;
  fullWidth?: boolean | WarButtonBreakpointMap<boolean>;
  contentAlign?:
    WarButtonContentAlign | WarButtonBreakpointMap<WarButtonContentAlign>;
  overflow?: WarButtonOverflow | WarButtonBreakpointMap<WarButtonOverflow>;
  breakpoints?: WarButtonBreakpoints;
  containerBreakpoints?: WarButtonBreakpoints;
  /** Attribute that receives `testId`; defaults to `data-testid`. */
  testIdAttribute?: string;
}

export interface ResolvedButtonProviderConfig extends WarButtonConfigDefaults {
  readonly hasGlobalCircleShape: boolean;
}

const PROVIDER_TAGS = new Set(['war-config-provider', 'war-ui-config']);
const CONFIG_ATTRS = [
  'button',
  'size',
  'density',
  'shape',
  'hit-area',
  'hit-area-pointer',
  'full-width',
  'content-align',
  'overflow',
  'breakpoints',
  'container-breakpoints',
  'data-war-density',
] as const;

const listeners = new Set<() => void>();

/** Loads the button's provider feature, which reads these defaults, once a provider is used. */
function loadButtonProvider(): void {
  const ctor = globalThis.customElements?.get('war-button');
  if (ctor) void loadClassFeature(ctor as { features?: WarFeatures }, 'configProvider');
}

function emitConfigChange(): void {
  loadButtonProvider();
  for (const listener of [...listeners]) listener();
}

const Base = globalThis.HTMLElement ?? (class {} as typeof HTMLElement);

/**
 * Cascading configuration provider (`<war-config-provider>`) and global defaults registry (`WarConfigProvider.button`).
 */
export class WarConfigProvider extends Base {
  static readonly observedAttributes = [...CONFIG_ATTRS];

  private static globalButton: WarButtonConfigDefaults = {};

  static get button(): WarButtonConfigDefaults {
    return this.globalButton;
  }

  static set button(value: WarButtonConfigDefaults | undefined) {
    this.globalButton = value ? { ...value } : {};
    emitConfigChange();
  }

  static setButton(defaults: WarButtonConfigDefaults): void {
    this.globalButton = { ...this.globalButton, ...defaults };
    emitConfigChange();
  }

  static reset(): void {
    this.globalButton = {};
    emitConfigChange();
  }

  private buttonConfig: WarButtonConfigDefaults | undefined;

  get button(): WarButtonConfigDefaults {
    if (this.buttonConfig) return this.buttonConfig;
    const parsed = parseJsonAttr(this.getAttribute('button'));
    return isPlainObject(parsed) ? parsed : {};
  }

  set button(value: WarButtonConfigDefaults | null | undefined) {
    this.buttonConfig = value ? { ...value } : undefined;
    emitConfigChange();
  }

  attributeChangedCallback(): void {
    emitConfigChange();
  }

  connectedCallback(): void {
    emitConfigChange();
  }

  disconnectedCallback(): void {
    emitConfigChange();
  }
}

if (
  globalThis.customElements &&
  !globalThis.customElements.get('war-config-provider')
) {
  globalThis.customElements.define('war-config-provider', WarConfigProvider);
}

interface ConfigWatcher {
  listeners: Set<() => void>;
  observer: MutationObserver | undefined;
  observed: WeakSet<Element>;
  unsubscribeDirect: () => void;
  unsubscribeGlobal: () => void;
}

const docWatchers = new WeakMap<Document, ConfigWatcher>();

export function watchButtonConfig(
  doc: Document | undefined,
  listener: () => void,
): () => void {
  if (!doc) {
    listeners.add(listener);
    const unsubGlobal = WarUIConfig.subscribe(listener);
    return () => {
      listeners.delete(listener);
      unsubGlobal();
    };
  }
  let watcher = docWatchers.get(doc);
  if (!watcher) {
    const docListeners = new Set<() => void>();
    const fire = (): void => {
      for (const item of [...docListeners]) item();
    };
    listeners.add(fire);
    const unsubscribeGlobal = WarUIConfig.subscribe(fire);
    let observer: MutationObserver | undefined;
    if (typeof MutationObserver === 'function' && doc.documentElement) {
      observer = new MutationObserver((records) => {
        for (const record of records) {
          if (
            record.type === 'attributes' &&
            record.target instanceof Element &&
            (PROVIDER_TAGS.has(record.target.localName) ||
              record.attributeName === 'data-war-density')
          ) {
            fire();
            return;
          }
        }
      });
      observer.observe(doc.documentElement, {
        attributes: true,
        attributeFilter: [...CONFIG_ATTRS],
        subtree: true,
      });
    }
    watcher = {
      listeners: docListeners,
      observer,
      observed: new WeakSet<Element>(),
      unsubscribeDirect: () => {
        listeners.delete(fire);
      },
      unsubscribeGlobal,
    };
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
      current.unsubscribeGlobal();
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
    attributeFilter: [...CONFIG_ATTRS],
  });
}

function readAttrOrJson<T>(element: Element, attr: string): T | undefined {
  const raw = element.getAttribute(attr)?.trim();
  if (!raw) return undefined;
  const json = parseJsonAttr(raw);
  if (json !== undefined) return json as T;
  return raw as unknown as T;
}

function mergeProviderElement(
  target: WarButtonConfigDefaults,
  element: Element,
): void {
  const propObj = (element as Partial<WarConfigProvider>).button;
  const attrObj = parseJsonAttr(element.getAttribute('button'));
  const obj: WarButtonConfigDefaults | undefined = isPlainObject(propObj)
    ? propObj
    : isPlainObject(attrObj)
      ? attrObj
      : undefined;

  if (obj) {
    if (obj.size !== undefined) target.size = obj.size;
    if (obj.testIdAttribute !== undefined)
      target.testIdAttribute = obj.testIdAttribute;
    if (obj.density !== undefined) target.density = obj.density;
    if (obj.shape !== undefined) target.shape = obj.shape;
    if (obj.hitArea !== undefined) target.hitArea = obj.hitArea;
    if (obj.hitAreaPointer !== undefined)
      target.hitAreaPointer = obj.hitAreaPointer;
    if (obj.fullWidth !== undefined) target.fullWidth = obj.fullWidth;
    if (obj.contentAlign !== undefined) target.contentAlign = obj.contentAlign;
    if (obj.overflow !== undefined) target.overflow = obj.overflow;
    if (obj.breakpoints !== undefined) {
      target.breakpoints = { ...target.breakpoints, ...obj.breakpoints };
    }
    if (obj.containerBreakpoints !== undefined) {
      target.containerBreakpoints = {
        ...target.containerBreakpoints,
        ...obj.containerBreakpoints,
      };
    }
  }

  const attrSize = readAttrOrJson<WarButtonSize>(element, 'size');
  if (attrSize !== undefined) target.size = attrSize;

  const attrDensity =
    readAttrOrJson<WarButtonConfigDefaults['density']>(element, 'density') ??
    (element.getAttribute('data-war-density')?.trim() as
      WarButtonDensity | undefined);
  if (attrDensity !== undefined) target.density = attrDensity;

  const attrShape = readAttrOrJson<WarButtonConfigDefaults['shape']>(
    element,
    'shape',
  );
  if (attrShape !== undefined) target.shape = attrShape;

  const attrHitArea = readAttrOrJson<WarButtonHitArea>(element, 'hit-area');
  if (attrHitArea !== undefined) target.hitArea = attrHitArea;

  const attrHitPointer = element.getAttribute('hit-area-pointer')?.trim() as
    WarButtonHitAreaPointer | undefined;
  if (attrHitPointer) target.hitAreaPointer = attrHitPointer;

  if (element.hasAttribute('full-width')) {
    const rawFw = element.getAttribute('full-width')?.trim();
    const jsonFw = parseJsonAttr(rawFw ?? null);
    target.fullWidth =
      jsonFw !== undefined
        ? (jsonFw as boolean | WarButtonBreakpointMap<boolean>)
        : rawFw !== 'false';
  }

  const attrAlign = readAttrOrJson<WarButtonConfigDefaults['contentAlign']>(
    element,
    'content-align',
  );
  if (attrAlign !== undefined) target.contentAlign = attrAlign;

  const attrOverflow = readAttrOrJson<WarButtonConfigDefaults['overflow']>(
    element,
    'overflow',
  );
  if (attrOverflow !== undefined) target.overflow = attrOverflow;

  const attrBp = parseJsonAttr(element.getAttribute('breakpoints'));
  if (isPlainObject(attrBp)) {
    target.breakpoints = {
      ...target.breakpoints,
      ...(attrBp as WarButtonBreakpoints),
    };
  }

  const attrCbp = parseJsonAttr(element.getAttribute('container-breakpoints'));
  if (isPlainObject(attrCbp)) {
    target.containerBreakpoints = {
      ...target.containerBreakpoints,
      ...(attrCbp as WarButtonBreakpoints),
    };
  }
}

/**
 * Resolves cascading button defaults from `WarUIConfig`, `WarConfigProvider.button`,
 * and outer -> inner `<war-config-provider>` / `<war-ui-config>` ancestors.
 */
export function resolveButtonProviderConfig(
  host: Element,
): ResolvedButtonProviderConfig {
  const globalUi = WarUIConfig.get();
  const globalBtn = WarConfigProvider.button;
  const merged: WarButtonConfigDefaults = {
    ...(globalUi.density ? { density: globalUi.density } : {}),
    ...globalBtn,
  };

  const providers: Element[] = [];
  let node: Node | null =
    host.parentNode ?? (host as Partial<ShadowRoot>).host ?? null;
  while (node) {
    if (node.nodeType === 1) {
      const el = node as Element;
      if (
        PROVIDER_TAGS.has(el.localName) ||
        el.hasAttribute('data-war-density')
      ) {
        providers.push(el);
      }
    }
    node = node.parentNode ?? (node as Partial<ShadowRoot>).host ?? null;
  }

  for (const el of [...providers].reverse()) {
    observeProvider(el);
    if (PROVIDER_TAGS.has(el.localName)) {
      mergeProviderElement(merged, el);
    } else {
      const d = el.getAttribute('data-war-density')?.trim() as
        WarButtonDensity | undefined;
      if (d) merged.density = d;
    }
  }

  const hasGlobalCircleShape =
    merged.shape === 'circle' ||
    (isPlainObject(merged.shape) &&
      Object.values(merged.shape).includes('circle'));

  return {
    ...merged,
    hasGlobalCircleShape,
  };
}
