import { css } from 'lit';

/** Combo box field, toggle and label styles. */
export const comboFieldStyles = css`
  [part='base'] {
    flex-wrap: wrap;
  }
  [part='input'] {
    flex: 1 1 6rem;
  }
  [part='toggle'] {
    min-block-size: var(--war-control-block-size);
    min-inline-size: var(--war-control-block-size);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  [part='toggle']:disabled {
    background: var(--war-color-disabled);
    color: var(--war-color-on-disabled);
    cursor: default;
  }
  [part='listbox'] {
    inset-block-start: 100%;
    inset-inline: 0;
  }
  [part='label'] {
    flex: 0 0 100%;
    font-weight: var(--war-font-weight-semibold);
  }
  [part='required'] {
    color: var(--war-color-danger);
  }
`;
