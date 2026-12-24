import { css } from 'lit';

export const buttonPressStyles = css`
  [part='ripple'] {
    position: absolute;
    inline-size: 0.75rem;
    block-size: 0.75rem;
    margin: -0.375rem 0 0 -0.375rem;
    border-radius: 50%;
    background: currentcolor;
    opacity: 0.3;
    pointer-events: none;
    animation: war-button-ripple 500ms ease-out forwards;
  }
  @keyframes war-button-ripple {
    to {
      transform: scale(8);
      opacity: 0;
    }
  }
  [part='hold'] {
    position: absolute;
    inset-block-end: 0;
    inset-inline-start: 0;
    block-size: 3px;
    background: currentcolor;
  }
  [part='confirm'] {
    display: inline-flex;
    gap: var(--war-space-sm);
    align-items: center;
    padding: var(--war-space-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    border: 1px solid currentcolor;
    border-radius: var(--war-radius-sm);
  }
  @media (prefers-reduced-motion: reduce) {
    [part='ripple'] {
      display: none;
    }
  }
`;
