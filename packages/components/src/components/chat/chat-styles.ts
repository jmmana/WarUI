import { css } from 'lit';

export const chatStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    min-block-size: 0;
    font-family: var(--war-font-family, inherit);
    color: var(--war-color-on-surface, inherit);
    background: var(--war-chat-background, transparent);
  }
  [part='log'] {
    display: flex;
    flex-direction: column;
    gap: var(--war-chat-gap, var(--war-space-md, 1rem));
    padding: var(--war-chat-padding, var(--war-space-md, 1rem));
    overflow-y: auto;
    flex: 1 1 auto;
  }
  [part='empty'] {
    color: var(--war-color-on-surface-muted, inherit);
    text-align: center;
  }
`;

export const messageStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    max-inline-size: 100%;
  }
  :host([role-kind='user']) {
    align-items: flex-end;
  }
  [part='message'] {
    max-inline-size: min(100%, var(--war-chat-message-max-width, 46rem));
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  [part='content'] {
    white-space: pre-wrap;
  }
  :host([layout='bubble']) [part='message'],
  :host([layout='mixed'][role-kind='user']) [part='message'] {
    padding: var(--war-space-sm, 0.5rem) var(--war-space-md, 1rem);
    border-radius: var(--war-chat-bubble-radius, var(--war-radius-md, 0.5rem));
    background: var(
      --war-chat-bubble-background,
      var(--war-color-surface-variant, transparent)
    );
    border: var(--war-border-width, 1px) solid
      var(--war-color-border-subtle, transparent);
  }
  :host([layout='bubble'][role-kind='user']) [part='message'],
  :host([layout='mixed'][role-kind='user']) [part='message'] {
    background: var(
      --war-chat-user-background,
      var(--war-color-primary-container, transparent)
    );
  }
  :host([role-kind='system']) [part='message'] {
    color: var(--war-color-on-surface-muted, inherit);
    font-size: var(--war-font-size-sm, 0.875rem);
    text-align: center;
  }
  [part='reasoning'] {
    color: var(--war-color-on-surface-muted, inherit);
    font-size: var(--war-font-size-sm, 0.875rem);
    border-inline-start: var(--war-border-width, 1px) solid
      var(--war-color-border, currentColor);
    padding-inline-start: var(--war-space-sm, 0.5rem);
    margin-block: var(--war-space-xs, 0.25rem);
  }
  [part='part-chip'] {
    display: inline-block;
    margin-block: var(--war-space-xs, 0.25rem);
    padding: 0 var(--war-space-sm, 0.5rem);
    border: var(--war-border-width, 1px) solid
      var(--war-color-border, currentColor);
    border-radius: var(--war-radius-full, 999px);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  [part='error'] {
    display: flex;
    align-items: center;
    gap: var(--war-space-sm, 0.5rem);
    color: var(--war-color-danger, inherit);
  }
  [part='retry'] {
    font: inherit;
    color: inherit;
    background: transparent;
    border: var(--war-border-width, 1px) solid currentColor;
    border-radius: var(--war-radius-md, 0.5rem);
    padding: 0 var(--war-space-sm, 0.5rem);
    min-block-size: 1.5rem;
    cursor: pointer;
  }
  [part='retry']:focus-visible {
    outline: var(--war-focus-width, 2px) solid
      var(--war-color-focus-ring, currentColor);
    outline-offset: 2px;
  }
  [part='stopped'] {
    color: var(--war-color-on-surface-muted, inherit);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  [part='thinking'] {
    display: inline-flex;
    gap: var(--war-space-xs, 0.25rem);
    color: var(--war-color-on-surface-muted, inherit);
  }

  /* Arrival effects: only transform and opacity, space is reserved by the element itself. */
  :host([entering]) {
    animation-duration: var(
      --war-chat-enter-duration,
      var(--war-duration-slow, 240ms)
    );
    animation-timing-function: ease-out;
    animation-fill-mode: backwards;
  }
  :host([entering][data-motion='full'][enter='fade']),
  :host([entering][data-motion='reduced']) {
    animation-name: war-chat-fade;
  }
  :host([entering][data-motion='full'][enter='slide']) {
    animation-name: war-chat-slide;
  }
  :host([entering][data-motion='full'][enter='scale']) {
    animation-name: war-chat-scale;
  }
  .reveal-fade {
    animation: war-chat-fade var(--war-chat-reveal-duration, 320ms) ease-out
      backwards;
  }
  .reveal-blur {
    animation: war-chat-blur var(--war-chat-reveal-duration, 320ms) ease-out
      backwards;
  }
  :host([data-motion='reduced']) .reveal-blur,
  :host([data-motion='reduced']) .reveal-fade {
    animation-duration: 120ms;
    animation-name: war-chat-fade;
  }
  :host([data-motion='none']) *,
  :host([data-motion='none']) {
    animation: none !important;
  }
  @keyframes war-chat-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes war-chat-blur {
    from {
      opacity: 0;
      filter: blur(4px);
    }
  }
  @keyframes war-chat-slide {
    from {
      opacity: 0;
      transform: translateY(0.5rem);
    }
  }
  @keyframes war-chat-scale {
    from {
      opacity: 0;
      transform: scale(0.96);
    }
  }
`;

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
    animation: war-chat-pulse 2s ease-in-out infinite;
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
