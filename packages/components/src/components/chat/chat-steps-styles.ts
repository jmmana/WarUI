import { css } from 'lit';

export const stepsStyles = css`
  :host {
    display: block;
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  details {
    border: var(--war-border-width, 1px) solid
      var(--war-color-border, currentColor);
    border-radius: var(--war-radius-md, 0.5rem);
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
  }
  summary {
    cursor: pointer;
    min-block-size: 1.5rem;
  }
  summary:focus-visible {
    outline: var(--war-focus-width, 2px) solid
      var(--war-color-focus-ring, currentColor);
    outline-offset: 2px;
  }
  ol {
    list-style: none;
    margin: var(--war-space-xs, 0.25rem) 0 0;
    padding: 0;
    display: grid;
    gap: var(--war-space-xs, 0.25rem);
  }
  li {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: var(--war-space-sm, 0.5rem);
  }
  [part='step-icon'] {
    inline-size: 1.25rem;
    text-align: center;
  }
  [part='step-status'] {
    margin-inline-start: var(--war-space-xs, 0.25rem);
    color: var(--war-color-on-surface-muted, inherit);
  }
  [part='step-detail'] {
    grid-column: 2;
    color: var(--war-color-on-surface-muted, inherit);
  }
  li[data-status='warning'] [part='step-icon'] {
    color: var(--war-color-warning, inherit);
  }
  li[data-status='error'] [part='step-icon'] {
    color: var(--war-color-danger, inherit);
  }
  li[data-status='done'] [part='step-icon'] {
    color: var(--war-color-success, inherit);
  }
  :host([data-motion='full']) li[data-status='running'] [part='step-icon'] {
    animation: war-chat-step-pulse 1.2s ease-in-out infinite;
  }
  @keyframes war-chat-step-pulse {
    50% {
      opacity: 0.4;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    li[data-status='running'] [part='step-icon'] {
      animation: none;
    }
  }
`;
