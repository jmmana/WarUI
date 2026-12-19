import { css } from 'lit';

/** Styles for the virtualized history rows, divider and loading rows. */
export const HISTORY_STYLES = css`
      :host {
        display: block;
        block-size: 20rem;
        overflow: hidden;
      }
      [part='viewport'] {
        block-size: 100%;
        overflow-y: auto;
        overscroll-behavior: contain;
        scroll-behavior: auto;
      }
      [part='spacer-before'] {
        block-size: var(--war-chat-history-before, 0px);
      }
      [part='spacer-after'] {
        block-size: var(--war-chat-history-after, 0px);
      }
      [part='row'] {
        padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
        overflow-anchor: none;
      }
      [part='row'][data-highlight] {
        background: var(--war-color-primary-container, var(--war-color-surface-variant));
        transition: background var(--war-duration-slow, 400ms);
      }
      [part='divider'] {
        display: flex;
        align-items: center;
        gap: var(--war-space-sm, 0.5rem);
        color: var(--war-color-primary);
      }
      [part='divider']::before,
      [part='divider']::after {
        content: '';
        flex: 1;
        border-block-start: 1px solid var(--war-color-primary);
      }
      @media (prefers-reduced-motion: reduce) {
        [part='row'][data-highlight] {
          transition: none;
        }
      }
    `;
