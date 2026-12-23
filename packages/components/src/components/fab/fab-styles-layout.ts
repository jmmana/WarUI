import { css } from 'lit';

/** Layout styles for WarFab. */
export const FAB_LAYOUT_STYLES = css`
      [part='tooltip'] {
        position: absolute;
        z-index: 1;
        inline-size: max-content;
        max-inline-size: 16rem;
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-radius-sm, 4px);
        background: var(--war-color-on-surface);
        color: var(--war-color-surface);
        font-size: var(--war-font-size-sm);
        pointer-events: none;
      }
      [part='tooltip'][data-placement='top'],
      [part='tooltip'][data-placement='bottom'] {
        inset-inline: 0;
        margin-inline: auto;
      }
      [part='tooltip'][data-placement='top'] {
        inset-block-end: calc(100% + 8px);
      }
      [part='tooltip'][data-placement='bottom'] {
        inset-block-start: calc(100% + 8px);
      }
      [part='tooltip'][data-placement='start'],
      [part='tooltip'][data-placement='end'] {
        inset-block: 0;
        block-size: fit-content;
        margin-block: auto;
      }
      [part='tooltip'][data-placement='start'] {
        inset-inline-end: calc(100% + 8px);
      }
      [part='tooltip'][data-placement='end'] {
        inset-inline-start: calc(100% + 8px);
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        white-space: nowrap;
        clip-path: inset(50%);
      }
      @keyframes war-fab-spin {
        to {
          transform: rotate(1turn);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) [part='base'],
        :host(:not([motion='full'])) [part='icon'],
        :host(:not([motion='full'])) [part='active-icon'],
        :host(:not([motion='full'])) [part='label'],
        :host(:not([motion='full'])) [part='progress'] .arc {
          transition: none;
        }
        :host(:not([motion='full']))
          [part='base']:active:not([aria-disabled='true']) {
          transform: none;
        }
        :host(:not([motion='full'])) [part='spinner'],
        :host(:not([motion='full'])) [part='progress'][data-indeterminate] {
          animation: none;
        }
      }
      @media (forced-colors: active) {
        [part='base'] {
          border: 2px solid ButtonText;
          background: ButtonFace;
          color: ButtonText;
        }
        [part='base'][aria-disabled='true'] {
          border-color: GrayText;
          color: GrayText;
        }
        [part='badge'] {
          border: 1px solid ButtonText;
          background: Canvas;
          color: CanvasText;
        }
        [part='progress'] .arc {
          stroke: Highlight;
        }
        [part='progress'] .track {
          stroke: GrayText;
        }
      }
      @media print {
        [part='base'] {
          box-shadow: none;
        }
      }
`;
