import { css } from 'lit';

export const composerStyles = css`
  :host {
    display: block;
  }
  [part='composer'] {
    display: flex;
    align-items: flex-end;
    gap: var(--war-space-sm, 0.5rem);
    padding: var(--war-space-sm, 0.5rem);
    border: var(--war-border-width, 1px) solid
      var(--war-color-border, currentColor);
    border-radius: var(--war-radius-md, 0.5rem);
    background: var(
      --war-chat-composer-background,
      var(--war-color-surface, transparent)
    );
  }
  [part='action'] {
    flex: none;
    display: inline-flex;
  }
  :host([data-motion='full']) [part='action'] > * {
    animation: war-chat-morph 120ms ease-out;
  }
  :host([data-motion='reduced']) [part='action'] > * {
    animation: war-chat-morph-fade 120ms linear;
  }
  @keyframes war-chat-morph {
    from {
      opacity: 0;
      transform: scale(0.8);
    }
  }
  @keyframes war-chat-morph-fade {
    from {
      opacity: 0;
    }
  }
`;
