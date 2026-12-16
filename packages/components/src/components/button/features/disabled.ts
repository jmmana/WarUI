/**
 * Disabled and soft-disabled states: the native `disabled` attribute and the
 * blocked state. Loaded by `disabled`, `soft-disabled`,
 * `focusable-when-disabled` or a disabled fieldset.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getButtonBase, isHardDisabled } from '../button-host.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    @media (forced-colors: active) {
      [part='base'][data-state='disabled'] {
        color: GrayText;
        border-color: GrayText;
      }

      [part='base'][data-state='soft-disabled'] {
        color: GrayText;
        border-style: dashed;
      }
    }
  }
`;

/** Sets the native `disabled` attribute on a native button base. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'state');
  return {
    updated() {
      const base = getButtonBase(host);
      if (base?.localName === 'button')
        setAttributeValue(base, 'disabled', isHardDisabled(host));
    },
  };
}
