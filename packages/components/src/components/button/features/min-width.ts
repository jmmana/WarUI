/** Minimum and maximum inline size (`min-width`, `max-width`). */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { emitDevWarning, getButtonBase, setBaseStyles } from '../button-host.js';
import { parseLengthApproxPx } from '../button-layout.js';
import type { WarButton } from '../war-button.js';
import { getPositiveLength } from './icon-size.js';

export const styles = css`
  @layer war.components {
    :host [part='base'][data-min-width]:not([data-variant='link']) {
      min-inline-size: var(--war-button-min-width, 0px);
    }
  }
`;

/** Warns when the minimum exceeds the maximum and writes the size variables. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      if (!changed.has('minWidth') && !changed.has('maxWidth')) return;
      const min = parseLengthApproxPx(host.minWidth);
      const max = parseLengthApproxPx(host.maxWidth);
      if (min !== undefined && max !== undefined && min > max)
        emitDevWarning(
          host,
          {
            code: 'min-exceeds-max',
            prop: 'minWidth',
            value: String(host.minWidth),
            suggestion: String(host.maxWidth),
            message: `minWidth (${String(host.minWidth)}) exceeds maxWidth (${String(host.maxWidth)}); minWidth takes precedence.`,
          },
          `min-max:${min}:${max}`,
        );
    },
    updated() {
      const min = getPositiveLength(host.minWidth);
      setAttributeValue(getButtonBase(host), 'data-min-width', Boolean(min));
      setBaseStyles(host, 'minWidth', {
        '--war-button-min-width': min,
        '--war-button-max-width': getPositiveLength(host.maxWidth),
      });
    },
  };
}
