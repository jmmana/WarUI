import { css } from 'lit';

export const indicatorStyles = css`
  :host {
    display: inline-flex;
    align-items: center;
    gap: var(--war-chat-dot-gap, 0.25rem);
    min-block-size: 1.5rem;
  }
  [part='track'] {
    display: inline-flex;
    align-items: center;
    gap: var(--war-chat-dot-gap, 0.25rem);
  }
  [part='dot'] {
    inline-size: var(--war-chat-dot-size, 0.5rem);
    block-size: var(--war-chat-dot-size, 0.5rem);
    border-radius: var(--war-radius-full, 999px);
    background: var(
      --war-chat-dot-color,
      var(--war-color-on-surface-muted, currentColor)
    );
    opacity: 0.4;
  }
  :host([data-motion='full']) [part='dot'] {
    animation: war-chat-bounce 1.2s ease-in-out infinite;
  }
  :host([data-motion='full']) [part='dot']:nth-child(2) {
    animation-delay: 0.15s;
  }
  :host([data-motion='full']) [part='dot']:nth-child(3) {
    animation-delay: 0.3s;
  }
  :host([data-motion='reduced']) [part='dot'] {
    animation: war-chat-pulse 2s ease-in-out 2;
  }
  :host([variant='pulse']) [part='dot']:not(:first-child),
  :host([variant='ring']) [part='dot']:not(:first-child) {
    display: none;
  }
  :host([variant='pulse']) [part='dot'] {
    inline-size: calc(var(--war-chat-dot-size, 0.5rem) * 1.5);
    block-size: calc(var(--war-chat-dot-size, 0.5rem) * 1.5);
  }
  :host([variant='pulse'][data-motion='full']) [part='dot'] {
    animation: war-chat-pulse 1.4s ease-in-out infinite;
  }
  :host([variant='ring']) [part='dot'] {
    inline-size: calc(var(--war-chat-dot-size, 0.5rem) * 2.5);
    block-size: calc(var(--war-chat-dot-size, 0.5rem) * 2.5);
    background: transparent;
    border: 2px solid
      var(--war-chat-dot-color, var(--war-color-on-surface-muted, currentColor));
    border-block-start-color: transparent;
    opacity: 0.8;
  }
  :host([variant='ring'][data-motion='full']) [part='dot'] {
    animation: war-chat-spin 0.9s linear infinite;
  }
  :host([variant='bars']) [part='dot'] {
    inline-size: calc(var(--war-chat-dot-size, 0.5rem) * 0.6);
    block-size: calc(var(--war-chat-dot-size, 0.5rem) * 2);
    border-radius: 1px;
  }
  :host([variant='bars'][data-motion='full']) [part='dot'] {
    animation: war-chat-bars 1s ease-in-out infinite;
  }
  :host([variant='wave'][data-motion='full']) [part='dot'] {
    animation: war-chat-bounce 0.9s ease-in-out infinite;
  }
  @keyframes war-chat-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes war-chat-bars {
    0%,
    100% {
      transform: scaleY(0.4);
    }
    50% {
      transform: scaleY(1);
    }
  }
  @keyframes war-chat-bounce {
    0%,
    60%,
    100% {
      transform: translateY(0);
      opacity: 0.4;
    }
    30% {
      transform: translateY(-0.25rem);
      opacity: 1;
    }
  }
  @keyframes war-chat-pulse {
    0%,
    100% {
      opacity: 0.3;
    }
    50% {
      opacity: 0.9;
    }
  }
`;
