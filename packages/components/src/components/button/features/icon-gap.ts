/** Icon gap (`icon-gap`): space between the start, label and end content. */
import type { WarFeatureController } from '../../../base/features.js';
import { setBaseStyles } from '../button-host.js';
import type { WarButton } from '../war-button.js';
import { getPositiveLength } from './icon-size.js';

/** Writes `--war-button-gap`. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated() {
      setBaseStyles(host, 'iconGap', {
        '--war-button-gap': getPositiveLength(host.iconGap),
      });
    },
  };
}
