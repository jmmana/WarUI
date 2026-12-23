import { loadClassFeature } from '../../base/features.js';
import type { WarFeatures } from '../../base/features.js';

/** Loads the button's provider feature, which reads these defaults, once a provider is used. */
export function loadButtonProvider(): void {
  const ctor = globalThis.customElements?.get('war-button');
  if (ctor) void loadClassFeature(ctor as { features?: WarFeatures }, 'configProvider');
}
