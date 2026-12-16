/**
 * Link underline (`underline`: `always`, `hover`, `none`) of `variant="link"`;
 * the variant feature writes `data-underline`.
 */
import { css } from 'lit';
import type { WarFeatureController } from '../../../base/features.js';
import { applyEnumFallback } from '../button-host.js';
import { LINK_UNDERLINES } from '../button-options.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='base'][data-variant='link'][data-underline='hover'] {
      text-decoration: none;
    }

    [part='base'][data-variant='link'][data-underline='hover']:hover:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='link'][data-underline='hover']:focus-visible,
    [part='base'][data-variant='link'][data-underline='hover'][data-forced-state='hover'],
    [part='base'][data-variant='link'][data-underline='hover'][data-forced-state='focus'] {
      text-decoration: underline;
    }

    [part='base'][data-variant='link'][data-underline='none'] {
      text-decoration: none;
    }

    [part='base'][data-variant='link'][data-underline='none']:hover:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='link'][data-underline='none']:focus-visible,
    [part='base'][data-variant='link'][data-underline='none'][data-forced-state='hover'],
    [part='base'][data-variant='link'][data-underline='none'][data-forced-state='focus'] {
      background-color: color-mix(in srgb, var(--_btn-color) 10%, transparent);
      box-shadow: inset 0 -1px 0 currentColor;
    }
  }
`;

/** Repairs an unknown `underline` value. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      applyEnumFallback(host, changed, 'underline', LINK_UNDERLINES, 'always');
    },
  };
}
