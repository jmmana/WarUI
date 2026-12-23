/** Part classes (`classes`): consumer classes merged onto the internal parts. */
import type { WarFeatureController } from '../../../base/features.js';
import { applyPartClasses, type WarButtonClasses } from '../button-parts.js';
import type { WarButton } from '../war-button.js';

/** Applies the classes after every render, replacing the previous ones. */
export function createController(host: WarButton): WarFeatureController {
  let applied: WarButtonClasses | undefined;
  return {
    updated() {
      if (!host.shadowRoot) return;
      applyPartClasses(host.shadowRoot, host.classes, applied);
      applied = host.classes;
    },
  };
}
