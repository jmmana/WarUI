/** Mirrors directional icons in right-to-left contexts (`mirror-icons-in-rtl`). */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { getButtonBase } from '../button-host.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    :host(:dir(rtl))
      [part='base'][data-mirror-rtl]
      [part='intent-icon'][data-directional],
    [part='base'][data-dir='rtl'][data-mirror-rtl]
      [part='intent-icon'][data-directional],
    :host(:dir(rtl))
      [part='base'][data-mirror-rtl]
      [part='start']
      ::slotted([data-directional]),
    [part='base'][data-dir='rtl'][data-mirror-rtl]
      [part='start']
      ::slotted([data-directional]),
    :host(:dir(rtl))
      [part='base'][data-mirror-rtl]
      [part='end']
      ::slotted([data-directional]),
    [part='base'][data-dir='rtl'][data-mirror-rtl]
      [part='end']
      ::slotted([data-directional]) {
      transform: scaleX(-1);
    }
  }
`;

/** Writes `data-mirror-rtl`. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated() {
      setAttributeValue(getButtonBase(host), 'data-mirror-rtl', host.mirrorIconsInRtl);
    },
  };
}
