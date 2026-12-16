/**
 * Full width (`full-width`, `block`, a breakpoint map or the provider value):
 * `data-full-width` on the base element and the host; ignored on circles.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { emitDevWarning, getButtonBase } from '../button-host.js';
import { isBreakpointMap } from '../button-layout.js';
import { getBaseLayoutValue, getLayoutValue } from '../button-layout-rules.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    :host([full-width]),
    :host([block]),
    :host([data-full-width]) {
      display: block;
      inline-size: 100%;
      max-inline-size: var(--war-button-max-width, 100%);
    }

    :host([full-width]) [part='base'],
    :host([block]) [part='base'],
    :host([data-full-width]) [part='base'] {
      inline-size: 100%;
    }
  }
`;

/** True when the button fills its container outside any breakpoint. */
export function isFullWidth(host: WarButton): boolean {
  const value = getLayoutValue(host, 'fullWidth');
  const full = getBaseLayoutValue(host, value, false, (entry) =>
    typeof entry === 'boolean' ? entry : undefined,
  );
  if (getButtonBase(host)?.dataset['shape'] !== 'circle') return full;
  if (full && !isBreakpointMap(value))
    emitDevWarning(
      host,
      {
        code: 'circle-with-full-width',
        prop: 'fullWidth',
        value: 'true',
        suggestion: 'pill',
        message: 'fullWidth is ignored when shape="circle".',
      },
      'circle-fw',
    );
  return false;
}

/** Writes the full-width marks. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated() {
      const full = isFullWidth(host);
      setAttributeValue(getButtonBase(host), 'data-full-width', full);
      setAttributeValue(host, 'data-full-width', full);
    },
  };
}
