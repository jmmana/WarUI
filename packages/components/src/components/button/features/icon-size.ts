/** Icon size (`icon-size`): icons and spinner size without changing the button height. */
import type { WarFeatureController } from '../../../base/features.js';
import { setBaseStyles } from '../button-host.js';
import { normalizeCssLength } from '../button-layout.js';
import type { WarButton } from '../war-button.js';

/** Returns a valid non-negative CSS length, else undefined. */
export function getPositiveLength(value: unknown): string | undefined {
  const length = normalizeCssLength(value);
  return length.isNegative ? undefined : length.value;
}

/** Writes `--war-button-icon-size`. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated() {
      setBaseStyles(host, 'iconSize', {
        '--war-button-icon-size': getPositiveLength(host.iconSize),
      });
    },
  };
}
