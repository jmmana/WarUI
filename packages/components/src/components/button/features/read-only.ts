/** Read-only state: activation is ignored and `data-readonly` is set. Loaded by `readonly`. */
import { setAttributeValue } from '../../../base/attributes.js';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getButtonBase } from '../button-host.js';
import type { WarButton } from '../war-button.js';

/** Marks the base element read-only. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'state');
  return {
    updated() {
      setAttributeValue(getButtonBase(host), 'data-readonly', host.readOnly);
    },
  };
}
