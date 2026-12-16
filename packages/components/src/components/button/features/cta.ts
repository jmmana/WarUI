/**
 * Call-to-action modifier (`cta`) and its finite attention effect
 * (`attention`), off under reduced motion.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import {
  emitModifierVariantWarning,
  emitDevWarning,
  getButtonBase,
  isHardDisabled,
} from '../button-host.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    /* Call-to-action (CTA) modifier & subtle finite attention effect */
    [part='base'][data-cta] {
      min-block-size: max(
        24px,
        var(
          --war-button-cta-min-height,
          calc(var(--war-control-block-size) + var(--war-space-sm))
        )
      );
      padding-inline: var(
        --war-button-cta-padding-inline,
        calc(var(--war-control-padding-inline) + var(--war-space-sm))
      );
      font-size: var(--war-button-cta-font-size, var(--war-font-size-lg));
      font-weight: var(--war-button-cta-font-weight, 700);
      letter-spacing: 0.01em;
    }

    [part='base'][data-attention] {
      animation: war-button-attention 1.2s ease-in-out 2;
    }

    @keyframes war-button-attention {
      0%,
      100% {
        transform: scale(1);
      }
      50% {
        transform: scale(1.03);
      }
    }
    :host([data-reduced-motion]) [part='base'][data-attention] {
      animation: none;
    }
  }
`;

/** Warns when several active call-to-actions share a page. */
export function emitMultipleCtaWarning(host: WarButton): void {
  const active = [
    ...host.ownerDocument.querySelectorAll('war-button[cta]'),
  ].filter((button) => !button.hasAttribute('disabled'));
  if (active.length > 1)
    emitDevWarning(host, {
      code: 'multiple-cta',
      prop: 'cta',
      value: String(active.length),
      suggestion: 'single primary cta',
      message:
        'multiple active cta buttons detected on the same page; keep a single primary call-to-action.',
    });
}

/** Loads reduced-motion tracking, warns on misuse and writes the cta marks. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'motion');
  return {
    willUpdate(changed) {
      emitModifierVariantWarning(host, changed, 'cta', 'link', 'solid" or "gradient');
    },
    updated(changed) {
      const isCta = host.cta && host.resolvedVariant !== 'link';
      const base = getButtonBase(host);
      setAttributeValue(base, 'data-cta', isCta);
      setAttributeValue(base, 'data-attention', isCta && host.attention);
      if (
        isCta &&
        host.isConnected &&
        !isHardDisabled(host) &&
        (changed.has('cta') || changed.has('variant') || changed.has('disabled'))
      )
        emitMultipleCtaWarning(host);
    },
  };
}
