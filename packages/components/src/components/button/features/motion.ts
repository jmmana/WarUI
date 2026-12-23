/**
 * Motion (`motion="reduce"`, or the system preference while a feature needs
 * it): stops animations and marks the host `data-reduced-motion`.
 */
import { css } from 'lit';
import { WarUITestMode } from '../../../base/dev-warn.js';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    :host([motion='reduce']) *,
    :host([motion='reduce']) *::before,
    :host([motion='reduce']) *::after {
      animation: none !important;
      transition: none !important;
    }
  }
`;

/** Tracks `prefers-reduced-motion` and writes `data-reduced-motion` on the host. */
export function createController(host: WarButton): WarFeatureController {
  let query: MediaQueryList | undefined;
  const sync = () =>
    setAttributeValue(
      host,
      'data-reduced-motion',
      Boolean(query?.matches) || Boolean(WarUITestMode.instantTransitions),
    );
  return {
    hostConnected() {
      query = host.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      );
      query?.addEventListener?.('change', sync);
      sync();
    },
    hostDisconnected() {
      query?.removeEventListener?.('change', sync);
      query = undefined;
    },
  };
}
