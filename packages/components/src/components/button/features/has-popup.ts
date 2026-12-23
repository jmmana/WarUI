/** Popup trigger semantics (`has-popup`, `expanded`): `aria-haspopup` and `aria-expanded`. */
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { getButtonBase } from '../button-host.js';
import type { WarButton } from '../war-button.js';

/** Writes `aria-haspopup` and `aria-expanded`. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated() {
      const base = getButtonBase(host);
      setAttributeValue(base, 'aria-haspopup', host.hasPopup);
      setAttributeValue(
        base,
        'aria-expanded',
        host.expanded === undefined ? undefined : String(host.expanded),
      );
    },
  };
}
