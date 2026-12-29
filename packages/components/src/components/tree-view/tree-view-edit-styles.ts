import { css } from 'lit';

export const editStyles = css`
  [part='editor'] {
    position: relative;
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem 0.5rem;
    min-inline-size: 0;
  }
  [part='editor-input'] {
    flex: 1;
    min-inline-size: 6rem;
    font: inherit;
    color: var(--war-color-on-surface);
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-primary);
    border-radius: var(--war-radius-sm, 0.25rem);
    padding: 0 0.25rem;
  }
  [part='editor-input'][aria-invalid='true'] {
    border: 2px solid var(--war-color-danger);
  }
  [part='editor-input'][readonly] {
    opacity: 0.7;
  }
  [part='editor-counter'],
  [part='editor-busy'],
  [part='node-state'] {
    font-size: 0.875em;
    color: color-mix(in srgb, var(--war-color-on-surface) 75%, transparent);
    white-space: nowrap;
  }
  [part='editor-error'] {
    flex-basis: 100%;
    font-size: 0.875em;
    color: var(--war-color-danger);
    white-space: normal;
  }
  [part='editor-error'].popover {
    position: absolute;
    z-index: 1;
    inset-block-start: 100%;
    inset-inline-start: 0;
    max-inline-size: min(20rem, 100%);
    padding: 0.25rem 0.5rem;
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-danger);
    border-radius: var(--war-radius-sm, 0.25rem);
  }
  [part='editor-error'].popover[data-flip] {
    inset-block: auto 100%;
  }
  [part='editor-error'].none,
  .edit-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  [part~='node-error'] {
    color: var(--war-color-danger);
  }
  .row[data-readonly='dimmed'] [part~='label'] {
    opacity: 0.6;
  }
  @media (pointer: coarse) {
    [part='editor-input'],
    [part='editor-retry'] {
      min-block-size: 2.25rem;
    }
  }
`;
