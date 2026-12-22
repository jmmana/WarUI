import { css } from 'lit';

export const editingStyles = css`
  .editor {
    min-inline-size: 0;
    max-inline-size: 13rem;
    border: 0;
    border-block-end: 2px solid currentcolor;
    background: transparent;
    color: inherit;
    font: inherit;
    outline: none;
    user-select: text;
    cursor: text;
  }
  .topic.dragging {
    z-index: 2;
    opacity: 0.75;
    pointer-events: none;
    cursor: grabbing;
  }
  .topic[data-drop='child'] {
    outline: 2px dashed var(--war-color-primary);
    outline-offset: 3px;
  }
  .topic[data-drop='before']::after,
  .topic[data-drop='after']::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    top: -7px;
    block-size: 3px;
    border-radius: var(--war-radius-full);
    background: var(--war-color-primary);
  }
  .topic[data-drop='after']::after {
    top: auto;
    bottom: -7px;
  }
  .topic[data-side='down'][data-drop='before']::after,
  .topic[data-side='down'][data-drop='after']::after {
    inset: 0 auto 0 -7px;
    inline-size: 3px;
    block-size: auto;
  }
  .topic[data-side='down'][data-drop='after']::after {
    left: auto;
    right: -7px;
  }
`;
