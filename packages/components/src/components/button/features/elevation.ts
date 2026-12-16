/**
 * Elevation level of `variant="elevated"` (`elevation`, 0 to 3): keeps the
 * value a whole number in range; the variant feature writes `data-elevation`.
 */
import type { WarFeatureController } from '../../../base/features.js';
import { clamp } from '../../../base/variants.js';
import type { WarButton } from '../war-button.js';

/** Rounds and clamps `elevation` when it changes. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      if (changed.has('elevation'))
        host.elevation = Math.round(clamp(host.elevation, 0, 3, 1));
    },
  };
}
