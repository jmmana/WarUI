/** Fluid sizing (`fluid`): grows and shrinks inside flex and grid containers. */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { getButtonBase } from '../button-host.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    :host([fluid]:not([data-shape='circle'])),
    :host([data-fluid]:not([data-shape='circle'])) {
      flex: 1 1 0;
      min-inline-size: var(--war-button-min-width, 0px);
      max-inline-size: var(--war-button-max-width, 100%);
      justify-self: stretch;
      align-self: stretch;
    }

    :host([fluid]:not([data-shape='circle'])) [part='base'],
    :host([data-fluid]:not([data-shape='circle'])) [part='base'] {
      inline-size: 100%;
      block-size: 100%;
      min-inline-size: var(--war-button-min-width, 0px);
    }
  }
`;

/** Writes the host `data-fluid` mark; circles keep their size. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated() {
      setAttributeValue(
        host,
        'data-fluid',
        host.fluid && getButtonBase(host)?.dataset['shape'] !== 'circle',
      );
    },
  };
}
