/**
 * Call-to-action modifier and the finite attention effect.
 * Roadmap IDs: none in source (cta, attention).
 */
import { css } from 'lit';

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
