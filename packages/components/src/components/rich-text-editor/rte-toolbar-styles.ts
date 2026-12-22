import { css } from 'lit';

/** Styles of the toolbar, adopted when the toolbar feature loads. */
export const richTextToolbarStyles = css`
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
      padding: 0.25rem;
      border-block-end: 1px solid
        var(--war-rich-text-border, var(--war-color-border, ButtonBorder));
    }
    .toolbar button {
      font: inherit;
      padding: 0.25rem 0.5rem;
      border: 1px solid
        var(--war-rich-text-border, var(--war-color-border, ButtonBorder));
      border-radius: 4px;
      background: var(--war-color-surface, ButtonFace);
      color: inherit;
      cursor: pointer;
    }
    .toolbar .split {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 0.125rem;
      align-items: center;
    }
    .toolbar select,
    .toolbar input {
      font: inherit;
      padding: 0.25rem;
      color: inherit;
      background: var(--war-color-surface, Field);
      min-inline-size: 0;
      max-inline-size: 10rem;
    }
    .toolbar .message {
      color: var(--war-color-error, CanvasText);
      font-size: 0.85em;
    }
    .toolbar button[aria-pressed='true'] {
      background: var(--war-color-primary, Highlight);
      color: var(--war-color-on-primary, HighlightText);
    }
    .toolbar button[aria-pressed='mixed'] {
      border-style: dashed;
    }
    .toolbar button:focus-visible {
      outline: var(--war-focus-ring-width, 2px) solid
        var(--war-color-focus-ring, Highlight);
    }
`;
