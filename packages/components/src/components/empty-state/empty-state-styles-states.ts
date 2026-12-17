import { css } from 'lit';

/** Styles (states) for WarEmptyState. */
export const EMPTY_STATE_STATES_STYLES = css`
      h2,
      p {
        margin-block: 0 var(--war-space-sm);
      }
      bdi {
        unicode-bidi: isolate;
      }
      .image {
        color: var(--war-empty-state-stroke, var(--war-color-on-surface));
      }
      svg {
        inline-size: var(--war-indicator-size-xl, 3rem);
        block-size: auto;
      }
      :host([size='xs']) svg {
        inline-size: var(--war-indicator-size-xs, 1rem);
      }
      :host([size='sm']) svg {
        inline-size: var(--war-indicator-size-sm, 1.5rem);
      }
      :host([size='md']) svg {
        inline-size: var(--war-indicator-size-md, 2rem);
      }
      :host([size='lg']) svg {
        inline-size: var(--war-indicator-size-lg, 2.5rem);
      }
      :host([shape='rounded']) section {
        border-radius: var(--war-radius-md);
      }
      :host([shape='pill']) section,
      :host([shape='circle']) section {
        border-radius: var(--war-radius-full);
      }
      :host([appearance]) section {
        background: var(--war-empty-state-fill);
        color: var(--war-empty-state-text);
        border: 1px solid var(--war-empty-state-stroke);
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
        gap: var(--war-space-sm);
      }
      ::slotted(img) {
        max-inline-size: 100%;
        block-size: auto;
      }
      :host([layout='horizontal']) {
        container-type: inline-size;
      }
      section,
      section > *,
      .actions > *,
      button,
      input,
      video {
        min-inline-size: 0;
        max-inline-size: 100%;
      }
      @container (max-width: 20rem) {
        :host([layout='horizontal']) section {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      :host(:not([touch-targets='false'])) :is(button, input, a, summary),
      :host(:not([touch-targets='false'])) ::slotted(:is(button, a, input)) {
        min-block-size: 44px;
        min-inline-size: min(44px, 100%);
        max-inline-size: 100%;
        align-content: center;
      }
      a,
      summary {
        display: inline-block;
      }
      :host(:focus-visible),
      :focus-visible,
      ::slotted(:focus-visible) {
        outline: var(--war-focus-ring-width, 2px) solid
          var(--war-focus-ring-color, currentColor);
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      .sr-only,
      :host([text-alternative='assistive']) #text-alternative {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [role='tooltip'] {
        max-inline-size: 40ch;
        padding: var(--war-space-xs, 0.25rem);
        border: 1px solid currentColor;
        overflow-wrap: anywhere;
      }
      @media (forced-colors: active) {
        :host section,
        button,
        [role='tooltip'] {
          border: 1px solid ButtonText;
        }
        svg {
          color: CanvasText;
        }
        :host(:focus-visible),
        :focus-visible,
        ::slotted(:focus-visible) {
          outline-color: Highlight;
        }
        button:disabled {
          border-color: GrayText;
        }
        button[aria-current='true'] {
          border: 2px solid Highlight;
        }
      }
`;
