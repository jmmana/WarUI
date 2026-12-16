/**
 * Dashed add-action modifier (`dashed`) of the outlined and ghost variants.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { emitModifierVariantWarning, getButtonBase } from '../button-host.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    /* Dashed add-action modifier (outlined & ghost) */
    [part='base'][data-dashed] {
      border-style: dashed;
      --_btn-fg: color-mix(
        in srgb,
        var(--_btn-color) 75%,
        var(--war-color-on-surface)
      );
      --_btn-border: var(--war-color-border);
    }

    [part='base'][data-dashed][data-inverse] {
      --_btn-fg: color-mix(in srgb, var(--war-color-surface) 85%, transparent);
      --_btn-border: color-mix(
        in srgb,
        var(--war-color-surface) 65%,
        transparent
      );
    }

    [part='base'][data-dashed]:hover:not([aria-disabled='true']),
    [part='base'][data-dashed][data-forced-state='hover'] {
      --_btn-fg: var(--_btn-color);
      --_btn-border: var(--_btn-color);
    }

    [part='base'][data-dashed][data-inverse]:hover:not([aria-disabled='true']),
    [part='base'][data-dashed][data-inverse][data-forced-state='hover'] {
      --_btn-fg: var(--war-color-surface);
      --_btn-border: var(--war-color-surface);
    }
  }
`;

/** Warns on `variant="solid"` and writes `data-dashed`. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      emitModifierVariantWarning(host, changed, 'dashed', 'solid', 'outlined" or "ghost');
    },
    updated() {
      const variant = host.resolvedVariant;
      setAttributeValue(
        getButtonBase(host),
        'data-dashed',
        host.dashed && (variant === 'outlined' || variant === 'ghost'),
      );
    },
  };
}
