/**
 * Provider defaults: the size, density, shape, full width, alignment,
 * overflow and hit area given by `<war-config-provider>`, `<war-ui-config>`,
 * `[data-war-density]` ancestors or `WarConfigProvider.button`.
 */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import {
  resolveButtonProviderConfig,
  syncButtonConfigWatcher,
} from '../button-config.js';
import { emitDevWarning, getButtonRuntime } from '../button-host.js';
import type { WarButton } from '../war-button.js';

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
