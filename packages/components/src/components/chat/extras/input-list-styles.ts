import { css } from 'lit';

export const listStyles = css`
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-xs, 0.25rem);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  [part='chip'] {
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-xs, 0.25rem);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md, 0.5rem);
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    background: var(--war-color-surface-variant, var(--war-color-surface));
  }
  [part='name'] {
    max-inline-size: 12rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [part='error'] {
    color: var(--war-color-error);
  }
  progress {
    inline-size: 4rem;
    accent-color: var(--war-color-primary);
  }
  [part='drop'] {
    display: none;
    border: 2px dashed var(--war-color-primary);
    border-radius: var(--war-radius-md, 0.5rem);
    padding: var(--war-space-md, 1rem);
    text-align: center;
  }
  :host([dragging]) [part='drop'] {
    display: block;
  }
  input[type='file'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    opacity: 0;
    pointer-events: none;
  }
`;
