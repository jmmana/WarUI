import { css } from 'lit';

/** Styles for the citation pills and cards of the markdown view. */
export const markdownCitationStyles = css`
  [part='citation'] {
    position: relative;
    display: inline-block;
  }
  [part='sr'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  [part='citation-pill'] {
    display: inline-block;
    min-inline-size: 1.25rem;
    padding: 0 var(--war-space-xs, 0.25rem);
    border-radius: var(--war-radius-full, 999px);
    background: var(
      --war-chat-citation-background,
      var(--war-color-surface-variant, transparent)
    );
    color: var(--war-chat-citation-color, var(--war-color-primary, inherit));
    border: var(--war-border-width, 1px) solid
      var(--war-color-border-subtle, currentColor);
    font-size: 0.75em;
    line-height: 1.4;
    text-align: center;
    text-decoration: none;
    vertical-align: super;
  }
  [part='citation-card'] {
    position: absolute;
    inset-block-start: 100%;
    inset-inline-start: 0;
    z-index: 2;
    display: none;
    flex-direction: column;
    gap: var(--war-space-xs, 0.25rem);
    min-inline-size: 12rem;
    max-inline-size: 18rem;
    padding: var(--war-space-sm, 0.5rem);
    border: var(--war-border-width, 1px) solid
      var(--war-color-border, currentColor);
    border-radius: var(--war-radius-md, 0.5rem);
    background: var(--war-color-surface, canvas);
    color: var(--war-color-on-surface, inherit);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  [part='citation'][data-open] [part='citation-card'] {
    display: flex;
  }
`;
