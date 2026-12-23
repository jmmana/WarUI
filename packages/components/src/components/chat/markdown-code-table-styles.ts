import { css } from 'lit';

/** Styles for code blocks, tables and blocked images of the markdown view. */
export const markdownCodeTableStyles = css`
  [part='code-block'] {
    border: var(--war-border-width, 1px) solid
      var(--war-color-border-subtle, currentColor);
    border-radius: var(--war-radius-md, 0.5rem);
    overflow: hidden;
  }
  [part='code-header'] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--war-space-sm, 0.5rem);
    padding: 0 var(--war-space-sm, 0.5rem);
    font-size: var(--war-font-size-sm, 0.875rem);
    background: var(
      --war-chat-code-background,
      var(--war-color-surface-variant, transparent)
    );
  }
  pre {
    margin: 0;
    padding: var(--war-space-sm, 0.5rem);
    overflow-x: auto;
  }
  pre code {
    padding: 0;
    background: none;
  }
  [part='table-tools'] {
    display: flex;
    gap: var(--war-space-xs, 0.25rem);
    justify-content: flex-end;
  }
  [part='table-tools'] button {
    font: inherit;
    font-size: var(--war-font-size-sm, 0.875rem);
    cursor: pointer;
  }
  [part='table-wrap'] {
    overflow-x: auto;
  }
  table {
    border-collapse: collapse;
  }
  th,
  td {
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    border: var(--war-border-width, 1px) solid
      var(--war-color-border-subtle, currentColor);
  }
  [part='blocked-image'] {
    display: inline-flex;
    gap: var(--war-space-sm, 0.5rem);
    align-items: center;
    padding: 0 var(--war-space-sm, 0.5rem);
    border: var(--war-border-width, 1px) dashed
      var(--war-color-border, currentColor);
    border-radius: var(--war-radius-md, 0.5rem);
  }
  img {
    max-inline-size: 100%;
  }
`;
