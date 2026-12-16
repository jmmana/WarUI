/** Forced interaction state for previews and screenshots. Loaded by `forced-state`. */
import { setAttributeValue } from '../../../base/attributes.js';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { enumOr } from '../../../base/variants.js';
import { getButtonBase } from '../button-host.js';
import { FORCED_STATES } from '../button-options.js';
import type { WarButton } from '../war-button.js';

/** Repairs an unknown value and writes `data-forced-state`. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'state');
  return {
    willUpdate(changed) {
      if (changed.has('forcedState') && host.forcedState !== undefined)
        host.forcedState = enumOr(host.forcedState, FORCED_STATES, undefined);
    },
    updated() {
      const state = host.forcedState;
      setAttributeValue(
        getButtonBase(host),
        'data-forced-state',
        state && state !== 'rest' ? state : undefined,
      );
    },
  };
}
