import { css } from 'lit';

export const gridGroupPanelStyles = css`
  :host {
    display: block;
  }
  [role='toolbar'],
  .columns,
  ol {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  [role='toolbar'] {
    min-block-size: 2.75rem;
    border: 1px dashed currentColor;
    align-items: center;
    padding: 0.5rem;
  }
  ol {
    margin: 0;
    padding-inline-start: 1rem;
  }
  li {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
  [draggable='true'] {
    touch-action: none;
  }
  .announcement {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
`;
