/** The move buttons and the marks of the rows while moving. */
import { css } from 'lit';

export const moveStyles = css`
  [part='move-bar'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    padding-block: 0.25rem;
  }
  [part='move-bar'] button {
    min-block-size: 2rem;
    min-inline-size: 2.75rem;
  }
  [part='move-bar'] button[aria-pressed='true'] {
    background: var(--war-color-primary-container);
    color: var(--war-color-on-primary-container);
    border-color: var(--war-color-primary);
  }
  .row[data-moving] {
    opacity: 0.6;
    font-style: italic;
  }
  .row[data-drop='before'] {
    box-shadow: inset 0 2px 0 var(--war-color-primary);
  }
  .row[data-drop='after'] {
    box-shadow: inset 0 -2px 0 var(--war-color-primary);
  }
  .row[data-drop='inside'] {
    outline: 2px dashed var(--war-color-primary);
    outline-offset: -2px;
  }
  @media (pointer: coarse) {
    [part='move-bar'] button {
      min-block-size: 2.75rem;
    }
  }
`;
