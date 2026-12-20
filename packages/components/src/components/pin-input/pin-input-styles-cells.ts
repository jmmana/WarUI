import { css } from 'lit';

export const pinInputStylesCells = css`
      :host {
        display: inline-block;
        --war-pin-input-cell-size: 2.75rem;
        --war-pin-input-gap: var(--war-space-xs);
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        gap: calc(var(--war-pin-input-gap) * 2);
      }
      [part='group'] {
        display: inline-flex;
        gap: var(--war-pin-input-gap);
      }
      [part='separator'] {
        color: var(--war-color-on-surface);
      }
      [part='cell'] {
        inline-size: var(--war-pin-input-cell-size);
        block-size: var(--war-pin-input-cell-size);
        padding: 0;
        border: var(--war-border-width) solid
          var(--war-pin-input-border-color, var(--war-color-border));
        border-radius: var(--war-pin-input-radius, var(--war-radius-md));
        background: var(--war-pin-input-background, var(--war-color-surface));
        color: var(--war-pin-input-color, var(--war-color-on-surface));
        font: inherit;
        font-family: var(--war-pin-input-font-family, inherit);
        font-size: calc(1em * var(--war-pin-input-font-scale, 1));
        font-variant-numeric: tabular-nums;
        font-weight: var(--war-font-weight-semibold);
        text-align: center;
      }
      [part='cell'][data-selected] {
        background: color-mix(in srgb, Highlight 30%, var(--war-color-surface));
      }
      :host([caret-style='block']) [part='cell'] {
        caret-shape: block;
      }
      :host([caret-style='underline']) [part='cell'] {
        caret-shape: underscore;
      }
      :host([caret-style='hidden']) [part='cell'] {
        caret-color: transparent;
      }
      :host([state='success']) [part='cell'] {
        border-color: var(--war-color-success);
      }
      :host([state='error']) [part='cell'],
      [part='cell'][data-mismatch] {
        border-color: var(--war-color-danger);
      }
      :host([state='verifying']) [part='base'] {
        opacity: 0.7;
      }
      :host([success-animation][state='success']) [part='group'] {
        animation: war-pin-pop 300ms ease-out;
      }
      [part='base'][data-shake] {
        animation: war-pin-shake 400ms ease-in-out;
      }
      @keyframes war-pin-shake {
        25% {
          translate: -6px 0;
        }
        75% {
          translate: 6px 0;
        }
      }
      @keyframes war-pin-pop {
        50% {
          transform: scale(1.08);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) [part='base'][data-shake],
        :host(:not([motion='full'])[success-animation][state='success'])
          [part='group'] {
          animation: none;
        }
      }
      :host([motion='reduce']) * {
        animation: none !important;
        transition: none !important;
      }
`;
