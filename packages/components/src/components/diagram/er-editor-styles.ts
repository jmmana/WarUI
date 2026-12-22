import { css } from 'lit';

/** Styles of the ER popover editor and of the connection effect, adopted with their feature. */
export const styles = css`
      .er-ripple {
        fill: none;
        stroke: var(--war-diagram-color-primary);
        stroke-width: 2;
        opacity: 0;
        transform-box: fill-box;
        transform-origin: center;
        animation: er-ripple 1s ease-out both;
      }
      .er-dot {
        fill: var(--war-diagram-color-primary);
        stroke: var(--war-diagram-color-surface);
        stroke-width: 1.5;
      }
      @keyframes er-ripple {
        0% {
          opacity: 0.9;
          transform: scale(0.4);
        }
        100% {
          opacity: 0;
          transform: scale(5);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .er-ripple {
          animation: none;
        }
        .er-effect {
          display: none;
        }
      }
      .er-editor {
        position: absolute;
        z-index: 5;
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        min-inline-size: 13rem;
        padding: 0.625rem;
        border: 1px solid var(--war-diagram-color-border);
        border-radius: var(--war-diagram-radius-small);
        background: var(--war-diagram-color-surface);
        color: var(--war-diagram-color-on-surface);
        font: 13px var(--war-diagram-font-family);
      }
      .er-editor label {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }
      .er-editor label.inline {
        flex-direction: row;
        align-items: center;
        gap: 0.375rem;
      }
      .er-editor input[type='text'],
      .er-editor select,
      .er-editor button {
        font: inherit;
        padding: 0.25rem 0.375rem;
        color: var(--war-diagram-color-on-surface);
        background: var(--war-diagram-color-surface);
        border: 1px solid var(--war-diagram-color-border);
        border-radius: var(--war-diagram-radius-small);
      }
      .er-editor button {
        cursor: pointer;
      }
`;
