/**
 * Density (`density`, a breakpoint map or the provider density): `data-density`.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { enumOr } from '../../../base/variants.js';
import { getButtonBase } from '../button-host.js';
import { BUTTON_DENSITIES } from '../button-layout.js';
import {
  applyLayoutFallback,
  getBaseLayoutValue,
  getLayoutValue,
} from '../button-layout-rules.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='base'][data-density='compact'] {
      --_btn-density-height-delta: -0.25rem;
      --_btn-density-gap-delta: -0.125rem;
      --war-button-density-scale: 0.88;
      padding-block: var(--war-button-padding-block, 0.0625rem);
    }

    [part='base'][data-density='spacious'] {
      --_btn-density-height-delta: 0.375rem;
      --_btn-density-gap-delta: 0.125rem;
      --war-button-density-scale: 1.15;
      padding-block: var(--war-button-padding-block, var(--war-space-xs));
    }
  }
`;

/** Repairs an unknown density and writes `data-density`. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      applyLayoutFallback(host, changed, 'density', BUTTON_DENSITIES, 'comfortable', true);
    },
    updated() {
      setAttributeValue(
        getButtonBase(host),
        'data-density',
        getBaseLayoutValue(host, getLayoutValue(host, 'density'), 'comfortable', (value) =>
          enumOr(value, BUTTON_DENSITIES, undefined),
        ),
      );
    },
  };
}
