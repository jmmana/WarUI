/** Vertical icon alignment of multi-line labels (`icon-align`: `center`, `top`). */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { getButtonBase, applyEnumFallback } from '../button-host.js';
import { BUTTON_ICON_ALIGNS } from '../button-layout.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='base'][data-icon-align='top'] {
      align-items: flex-start;
    }
  }
`;

/** Repairs an unknown value and writes `data-icon-align` when not centred. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      applyEnumFallback(host, changed, 'iconAlign', BUTTON_ICON_ALIGNS, 'center');
    },
    updated() {
      setAttributeValue(
        getButtonBase(host),
        'data-icon-align',
        host.iconAlign === 'center' ? undefined : host.iconAlign,
      );
    },
  };
}
