/** Grid self-alignment (`self-align`: `stretch`, `start`, `center`, `end`). */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { applyEnumFallback } from '../button-host.js';
import { BUTTON_SELF_ALIGNS } from '../button-layout.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    :host([data-self-align='stretch']:not([data-shape='circle'])) {
      place-self: stretch;
    }

    :host([data-self-align='start']:not([data-shape='circle'])) {
      place-self: start;
    }

    :host([data-self-align='center']:not([data-shape='circle'])) {
      place-self: center;
    }

    :host([data-self-align='end']:not([data-shape='circle'])) {
      place-self: end;
    }
  }
`;

/** Repairs an unknown value and writes the host `data-self-align` mark. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      applyEnumFallback(host, changed, 'selfAlign', BUTTON_SELF_ALIGNS, undefined);
    },
    updated() {
      setAttributeValue(host, 'data-self-align', host.selfAlign);
    },
  };
}
