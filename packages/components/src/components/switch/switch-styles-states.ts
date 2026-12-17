import { css } from 'lit';

/** Styles (states) for WarSwitch. */
export const SWITCH_STATES_STYLES = css`
      .visually-hidden {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @media (forced-colors: active) {
        [part='track'] {
          border-color: ButtonText;
        }
        [part='thumb'] {
          background: ButtonText;
        }
        [aria-checked='true'] [part='track'] {
          background: Highlight;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) * {
          transition: none !important;
        }
      }
      :host([motion='reduce']) * {
        transition: none !important;
        animation: none !important;
      }
      :host([theme]) {
        color: var(--war-color-on-surface);
        background: var(--war-color-surface);
      }
      :host([theme='high-contrast']) [part='track'] {
        border-width: calc(var(--war-border-width) * 2);
      }
      :host([theme='high-contrast']) [part='base']:focus-visible {
        outline-width: 4px;
      }
      [part='label'],
      [part='description'],
      [part='help'] {
        font-family: var(--war-font-family, inherit);
        font-size: calc(1em * var(--war-switch-font-scale, 1));
      }
      [part='track-label'] {
        font-variant-numeric: tabular-nums;
      }
      [part='label'] {
        unicode-bidi: isolate;
      }
      [part='meta'] {
        display: block;
        font-size: var(--war-font-size-sm);
        unicode-bidi: isolate;
      }
      :host([data-writing^='vertical']) [part='base'],
      :host([data-writing^='vertical']) [part='label'] {
        writing-mode: var(--war-switch-writing-mode);
      }
      :host([data-compact]) [part='description'],
      :host([data-compact]) [part='help'],
      :host([data-compact]) [part='meta'] {
        display: none;
      }
      [part='error-state'] {
        display: block;
        color: var(--war-color-danger);
      }
      [part='diagnostics'] {
        display: block;
        font-family: monospace;
        font-size: var(--war-font-size-sm);
      }
      [part='base']:focus-visible {
        outline: 2px solid var(--war-color-focus-ring);
        outline-offset: 2px;
      }
      :host([touch-targets]) [part='base'] {
        min-block-size: max(44px, var(--war-switch-touch-target, 0px));
        min-inline-size: 44px;
      }
      [part='text-alternative'],
      [part='tooltip'] {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      [part='tooltip'] {
        border: var(--war-border-width) solid var(--war-color-border);
        padding: var(--war-space-xs);
        max-inline-size: 20rem;
      }
`;
