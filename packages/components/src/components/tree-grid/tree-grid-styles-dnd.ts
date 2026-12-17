import { css } from 'lit';

/** Styles for the drag and drop indicators and previews of the tree grid. */
export const dragStyles = css`
    .row {
      position: relative;
    }
    .row[data-dragging='true'] {
      opacity: 0.5;
    }
    .row[data-drop] .drop-indicator {
      position: absolute;
      inset-inline: 0;
      pointer-events: none;
      z-index: 3;
    }
    .drop-indicator[data-position='before'] {
      inset-block-start: 0;
      border-block-start: var(--war-drop-line-width, 2px) solid
        var(--war-drop-line-color, var(--_accent));
    }
    .drop-indicator[data-position='after'] {
      inset-block-end: 0;
      border-block-end: var(--war-drop-line-width, 2px) solid
        var(--war-drop-line-color, var(--_accent));
    }
    .drop-indicator[data-position='inside'] {
      inset-block: 0;
      outline: var(--war-drop-line-width, 2px) dashed
        var(--war-drop-line-color, var(--_accent));
      outline-offset: -2px;
    }
    .drop-indicator[data-valid='false'] {
      border-color: var(--_danger);
      outline-color: var(--_danger);
      border-style: dotted;
    }
    .drop-guide {
      position: absolute;
      inset-block: 0;
      inline-size: 1px;
      background: var(--_muted);
      inset-inline-start: calc(
        var(--_indent-size) * attr(data-level number, 0)
      );
    }
    .drag-handle {
      cursor: grab;
      padding-inline-end: 0.25rem;
      color: var(--_muted);
      touch-action: none;
    }
    .drag-handle[data-disabled] {
      cursor: not-allowed;
      opacity: 0.4;
    }
    .drag-preview {
      position: fixed;
      pointer-events: none;
      z-index: 10;
      padding: 0.25rem 0.5rem;
      background: var(--_surface);
      border: 1px solid var(--_accent);
    }
    .drag-preview[data-valid='false'] {
      border-color: var(--_danger);
    }
`;
