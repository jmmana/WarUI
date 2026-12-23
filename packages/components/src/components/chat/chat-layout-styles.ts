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
  :host {
    position: relative;
    container-type: inline-size;
  }
  :host([fullscreen]) {
    block-size: var(--war-chat-viewport-height, 100dvh);
    padding-block-start: var(
      --war-chat-safe-area-top,
      env(safe-area-inset-top, 0px)
    );
    padding-block-end: var(
      --war-chat-safe-area-bottom,
      env(safe-area-inset-bottom, 0px)
    );
    padding-inline-start: var(
      --war-chat-safe-area-start,
      env(safe-area-inset-left, 0px)
    );
    padding-inline-end: var(
      --war-chat-safe-area-end,
      env(safe-area-inset-right, 0px)
    );
  }
  [part='content-wrap'] {
    display: flex;
    flex-direction: column;
    gap: var(--war-chat-gap, var(--war-space-md, 1rem));
    inline-size: 100%;
    max-inline-size: var(--war-chat-content-max-width, none);
    margin-inline: auto;
  }
  :host([density='compact']) {
    --war-chat-gap: var(--war-space-xs, 0.25rem);
    --war-chat-padding: var(--war-space-sm, 0.5rem);
  }
  :host([density='spacious']) {
    --war-chat-gap: var(--war-space-lg, 1.5rem);
    --war-chat-padding: var(--war-space-lg, 1.5rem);
  }
  [part='date-separator'] {
    display: flex;
    align-items: center;
    gap: var(--war-space-sm, 0.5rem);
    color: var(--war-color-on-surface-muted, inherit);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  [part='date-separator']::before,
  [part='date-separator']::after {
    content: '';
    flex: 1;
    border-block-start: var(--war-border-width, 1px) solid
      var(--war-color-border, currentColor);
  }
  [part='suggestions'] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-xs, 0.25rem);
    padding-inline: var(--war-chat-padding, var(--war-space-md, 1rem));
  }
  [part='disclaimer'] {
    margin: 0;
    padding-inline: var(--war-chat-padding, var(--war-space-md, 1rem));
    color: var(--war-color-on-surface-muted, inherit);
    font-size: var(--war-font-size-sm, 0.875rem);
    text-align: center;
  }
  [part='log'][data-layout='center'] {
    justify-content: center;
  }
  [part='welcome'] {
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--war-space-sm, 0.5rem);
  }
  [part='welcome-title'],
  [part='welcome-description'] {
    margin: 0;
  }
  [part='welcome-description'] {
    color: var(--war-color-on-surface-muted, inherit);
  }
  [part='starters'] {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: var(--war-space-sm, 0.5rem);
    inline-size: 100%;
    max-inline-size: 40rem;
  }
  [part='starter'] {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-xs, 0.25rem);
    padding: var(--war-space-sm, 0.5rem) var(--war-space-md, 1rem);
    text-align: start;
    font: inherit;
    color: inherit;
    background: var(
      --war-chat-starter-background,
      var(--war-color-surface, transparent)
    );
    border: var(--war-border-width, 1px) solid
      var(--war-color-border, currentColor);
    border-radius: var(--war-radius-md, 0.5rem);
    cursor: pointer;
  }
  [part='starter']:focus-visible,
  [part='log']:focus-visible,
  [part='scroll-button']:focus-visible {
    outline: var(--war-focus-width, 2px) solid
      var(--war-color-focus-ring, currentColor);
    outline-offset: 2px;
  }
  :host([data-motion='full']) [part='starter'],
  :host(:not([motion='none']):not([motion='reduced'])) [part='starter'] {
    animation: war-chat-fade var(--war-chat-enter-duration, 240ms) ease-out
      backwards;
  }
  [part='starter']:nth-child(2) {
    animation-delay: 40ms;
  }
  [part='starter']:nth-child(3) {
    animation-delay: 80ms;
  }
  [part='starter']:nth-child(4) {
    animation-delay: 120ms;
  }
  [part='starter']:nth-child(5) {
    animation-delay: 160ms;
  }
  [part='starter']:nth-child(6) {
    animation-delay: 200ms;
  }
  :host([motion='reduced']) [part='starter'],
  :host([motion='none']) [part='starter'] {
    animation: none;
  }
  @media (prefers-reduced-motion: reduce) {
    :host([motion='auto']) [part='starter'] {
      animation: none;
    }
  }
  [part='scroll-icon'] {
    display: inline-flex;
    inline-size: 1.25rem;
    block-size: 1.25rem;
  }
  [part='scroll-icon'] svg {
    inline-size: 100%;
    block-size: 100%;
  }
  [part='scroll-button'] {
    position: absolute;
    inset-inline-end: var(--war-space-md, 1rem);
    inset-block-end: var(--war-chat-scroll-button-offset, 5rem);
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-xs, 0.25rem);
    font: inherit;
    color: inherit;
    background: var(--war-color-surface, canvas);
    border: var(--war-border-width, 1px) solid
      var(--war-color-border, currentColor);
    border-radius: var(--war-radius-full, 999px);
    padding: 0 var(--war-space-sm, 0.5rem);
    cursor: pointer;
  }
  [part='badge-dot'] {
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-radius: var(--war-radius-full, 999px);
    background: var(--war-color-primary, currentColor);
  }
  [part='live-polite'],
  [part='live-assertive'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @container (max-width: 30rem) {
    [part='log'] {
      padding: var(--war-space-sm, 0.5rem);
    }
    [part='starters'] {
      grid-template-columns: 1fr;
    }
  }
  @media (forced-colors: active) {
    [part='scroll-button'],
    [part='starter'] {
      border-color: CanvasText;
    }
  }
`;
