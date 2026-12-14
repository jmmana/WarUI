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
      --war-chat-assistant-background,
      var(
        --war-chat-bubble-background,
        var(--war-color-surface-variant, transparent)
      )
    );
    color: var(--war-chat-assistant-color, inherit);
    border: var(--war-border-width, 1px) solid
      var(--war-color-border-subtle, transparent);
  }
  :host([layout='bubble'][role-kind='user']) [part='message'],
  :host([layout='mixed'][role-kind='user']) [part='message'] {
    background: var(
      --war-chat-user-background,
      var(--war-color-primary-container, transparent)
    );
    color: var(--war-chat-user-color, inherit);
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
  [part='actions'] {
    display: flex;
    gap: var(--war-space-xs, 0.25rem);
    min-block-size: var(--war-chat-actions-height, 2rem);
    visibility: hidden;
  }
  :host([actions-visibility='always']) [part='actions'],
  :host(:hover) [part='actions'],
  :host(:focus-within) [part='actions'],
  :host([data-tapped]) [part='actions'] {
    visibility: visible;
  }
  [part='reasoning'] summary {
    cursor: pointer;
  }
  [part='reasoning-body'] {
    color: var(--war-color-on-surface-muted, inherit);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  [part='tool'] {
    margin-block: var(--war-space-xs, 0.25rem);
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    border: var(--war-border-width, 1px) solid
      var(--war-color-border, currentColor);
    border-radius: var(--war-radius-md, 0.5rem);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  [part='tool'][data-state='error'] {
    border-color: var(--war-color-danger, currentColor);
  }
  [part='tool-header'] {
    display: flex;
    gap: var(--war-space-sm, 0.5rem);
    align-items: center;
  }
  [part='tool'] pre {
    margin: 0;
    max-block-size: 16rem;
    overflow: auto;
    white-space: pre-wrap;
    font-family: var(--war-font-family-mono, monospace);
  }
  [part='sources'] ol {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: var(--war-space-xs, 0.25rem);
  }
  [part='sources'][data-layout='cards'] ol {
    flex-direction: row;
    flex-wrap: wrap;
  }
  [part='sources'][data-layout='cards'] [part='source'] {
    border: var(--war-border-width, 1px) solid
      var(--war-color-border-subtle, currentColor);
    border-radius: var(--war-radius-md, 0.5rem);
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
  }
  [part='sources-title'] {
    margin: 0;
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  [part='source'] a,
  [part='source'] > span {
    display: inline-flex;
    gap: var(--war-space-xs, 0.25rem);
    align-items: center;
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  [part='source'] a {
    color: var(--war-color-primary, inherit);
  }
  [part='favicon'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1rem;
    block-size: 1rem;
    border-radius: var(--war-radius-full, 999px);
    background: var(--war-color-surface-variant, transparent);
    font-size: 0.625rem;
  }
  [part='header'] {
    display: flex;
    align-items: center;
    gap: var(--war-space-xs, 0.25rem);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  [part='time'] {
    color: var(--war-color-on-surface-muted, inherit);
  }
  [part='caret'] {
    display: inline-block;
    inline-size: 0.5ch;
    block-size: 1em;
    vertical-align: text-bottom;
    background: currentColor;
    opacity: 0.7;
  }
  :host([data-motion='full']) [part='caret'] {
    animation: war-chat-pulse 1s steps(2, jump-none) infinite;
  }
  [part='cut-off'],
  [part='approval'],
  [part='follow-ups'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs, 0.25rem);
  }
  [part='action-menu'] [role='menu'] {
    display: flex;
    flex-direction: column;
  }
  :host([show-time='hover']) [part='time'] {
    opacity: 0;
  }
  :host([show-time='hover']:hover) [part='time'],
  :host([show-time='hover']:focus-within) [part='time'] {
    opacity: 1;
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

export const codeBlockStyles = css`
  :host {
    display: block;
    border: var(--war-border-width, 1px) solid
      var(--war-color-border, currentColor);
    border-radius: var(--war-radius-md, 0.5rem);
    overflow: hidden;
  }
  [part='header'] {
    display: flex;
    align-items: center;
    gap: var(--war-space-sm, 0.5rem);
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    background: var(
      --war-chat-code-background,
      var(--war-color-surface-variant, transparent)
    );
  }
  [part='title'] {
    flex: 1;
    min-inline-size: 0;
  }
  button[part='toggle'] {
    font: inherit;
    color: inherit;
    background: transparent;
    border: var(--war-border-width, 1px) solid currentColor;
    border-radius: var(--war-radius-md, 0.5rem);
    min-block-size: 1.5rem;
    padding: 0 var(--war-space-sm, 0.5rem);
    cursor: pointer;
  }
  button[part='toggle']:focus-visible {
    outline: var(--war-focus-width, 2px) solid
      var(--war-color-focus-ring, currentColor);
    outline-offset: 2px;
  }
  pre {
    margin: 0;
    padding: var(--war-space-sm, 0.5rem);
    overflow: auto;
    font-family: var(--war-font-family-mono, monospace);
    font-size: 0.9em;
  }
`;
