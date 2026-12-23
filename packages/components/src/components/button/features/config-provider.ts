/**
 * Provider defaults: the size, density, shape, full width, alignment,
 * overflow and hit area given by `<war-config-provider>`, `<war-ui-config>`,
 * `[data-war-density]` ancestors or `WarConfigProvider.button`.
 */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { CONFIG_ATTRS, type WarButtonConfigDefaults } from '../button-config.js';
import { emitConfigChange } from '../../../functions/data/emit-config-change.js';
import { parseJsonAttr, isPlainObject } from '../button-layout.js';
import { resolveButtonProviderConfig } from '../../../functions/data/resolve-button-provider-config.js';
import { syncButtonConfigWatcher } from '../../../functions/data/sync-button-config-watcher.js';
import { emitDevWarning, getButtonRuntime } from '../button-host.js';
import type { WarButton } from '../war-button.js';

/** The base class: the platform element, or a stub where there is no DOM. */
const Base = globalThis.HTMLElement ?? (class {} as typeof HTMLElement);

/**
 * Cascading configuration provider (`<war-config-provider>`) and global defaults registry (`WarConfigProvider.button`).
 */
export class WarConfigProvider extends Base {
  static readonly observedAttributes = [...CONFIG_ATTRS];

  private static globalButton: WarButtonConfigDefaults = {};

  /** The global default props every button inherits. */
  static get button(): WarButtonConfigDefaults {
    return this.globalButton;
  }

  /** Replaces the global default props and notifies the buttons. */
  static set button(value: WarButtonConfigDefaults | undefined) {
    this.globalButton = value ? { ...value } : {};
    emitConfigChange();
  }

  /** Merges default props into the global ones and notifies the buttons. */
  static setButton(defaults: WarButtonConfigDefaults): void {
    this.globalButton = { ...this.globalButton, ...defaults };
    emitConfigChange();
  }

  /** Clears the global default props and notifies the buttons. */
  static reset(): void {
    this.globalButton = {};
    emitConfigChange();
  }

  private buttonConfig: WarButtonConfigDefaults | undefined;

  /** The default props this provider gives its descendants. */
  get button(): WarButtonConfigDefaults {
    if (this.buttonConfig) return this.buttonConfig;
    const parsed = parseJsonAttr(this.getAttribute('button'));
    return isPlainObject(parsed) ? parsed : {};
  }

  /** Sets the default props of this provider and notifies the buttons. */
  set button(value: WarButtonConfigDefaults | null | undefined) {
    this.buttonConfig = value ? { ...value } : undefined;
    emitConfigChange();
  }

  /** Notifies the buttons when a provider attribute changes. */
  attributeChangedCallback(): void {
    emitConfigChange();
  }

  /** Notifies the buttons when the provider connects. */
  connectedCallback(): void {
    emitConfigChange();
  }

  /** Notifies the buttons when the provider disconnects. */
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

export const docWatchers = new WeakMap<Document, ConfigWatcher>();

/** The feature that applies each provider default. */
const PROVIDED_FEATURES = {
  size: 'size',
  density: 'density',
  shape: 'shape',
  fullWidth: 'fullWidth',
  contentAlign: 'contentAlign',
  overflow: 'overflow',
  hitArea: 'hitArea',
  hitAreaPointer: 'hitArea',
} as const;

/** Resolves the provider defaults of a button and loads the features they need. */
export function applyProviderConfig(host: WarButton): void {
  const provider = resolveButtonProviderConfig(host);
  getButtonRuntime(host).provider = provider;
  for (const [prop, feature] of Object.entries(PROVIDED_FEATURES))
    if (provider[prop as keyof typeof PROVIDED_FEATURES] !== undefined)
      void loadFeature(host, feature);
  if (provider.hasGlobalCircleShape)
    emitDevWarning(
      host,
      {
        code: 'provider-circle-shape',
        prop: 'shape',
        value: 'circle',
        suggestion: 'pill or rounded',
        message:
          'setting shape="circle" globally on WarConfigProvider forces all buttons into fixed-aspect icon circles; prefer per-button circle.',
      },
      'provider-circle',
    );
}

/** Follows provider changes while connected. */
export function createController(host: WarButton): WarFeatureController {
  let stopWatching: (() => void) | undefined;
  return {
    hostConnected() {
      stopWatching = syncButtonConfigWatcher(host.ownerDocument, () =>
        host.requestUpdate(),
      );
      // A moved button may now sit under other providers.
      host.requestUpdate();
    },
    hostDisconnected() {
      stopWatching?.();
      getButtonRuntime(host).provider = undefined;
    },
    willUpdate() {
      if (host.isConnected) applyProviderConfig(host);
    },
  };
}
