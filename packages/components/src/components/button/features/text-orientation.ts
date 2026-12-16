/** Glyph orientation in vertical writing modes (`text-orientation`). */
import type { WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';

/** Applies `text-orientation` to the host when it changes. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated(changed) {
      if (changed.has('textOrientation'))
        host.style.textOrientation = host.textOrientation ?? '';
    },
  };
}
