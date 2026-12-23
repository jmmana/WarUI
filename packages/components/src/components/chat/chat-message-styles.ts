import { css } from 'lit';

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
