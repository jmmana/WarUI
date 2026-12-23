import { css } from 'lit';

export const styles = css`
    .toolbar {
      display: flex;
      flex-wrap: nowrap;
      gap: 0.25rem;
      align-items: center;
      padding: 0.25rem;
      position: relative;
      overflow: hidden;
      border-block-end: 1px solid var(--_border);
    }
    .tb-btn,
    .tb-more {
      min-block-size: 24px;
      background: transparent;
      border: 1px solid var(--_border);
      color: inherit;
      cursor: pointer;
      white-space: nowrap;
    }
    .tb-btn[aria-pressed='true'] {
      outline: 2px solid var(--_focus, currentColor);
    }
    .tb-btn[aria-disabled='true'] {
      opacity: 0.5;
      cursor: default;
    }
    .tb-menu {
      position: absolute;
      inset-inline-end: 0;
      inset-block-start: 100%;
      z-index: 15;
      display: grid;
      padding: 0.25rem;
      background: var(--_surface);
      border: 1px solid var(--_border);
    }
`;
