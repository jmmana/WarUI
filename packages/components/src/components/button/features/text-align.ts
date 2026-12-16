/** Text alignment of multi-line labels (`text-align`: `start`, `center`, `end`). */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { getButtonBase, applyEnumFallback } from '../button-host.js';
import { BUTTON_TEXT_ALIGNS } from '../button-layout.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='base'][data-text-align='start'] [part='label'] {
      text-align: start;
    }

    [part='base'][data-text-align='center'] [part='label'] {
      text-align: center;
    }

    [part='base'][data-text-align='end'] [part='label'] {
      text-align: end;
    }
  }
`;

/** Repairs an unknown value and writes `data-text-align`. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      applyEnumFallback(host, changed, 'textAlign', BUTTON_TEXT_ALIGNS, undefined);
    },
    updated() {
      setAttributeValue(getButtonBase(host), 'data-text-align', host.textAlign);
    },
  };
}
