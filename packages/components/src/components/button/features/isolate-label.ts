/** Bidi isolation of the label (`isolate-label`, on by default): turned off here. */
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';

/** Writes `dir="auto"` and `data-isolate` on the label part from `isolate-label`. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated() {
      const label = host.renderRoot?.querySelector('[part=label]');
      setAttributeValue(label, 'dir', host.isolateLabel ? 'auto' : undefined);
      setAttributeValue(label, 'data-isolate', host.isolateLabel);
    },
  };
}
