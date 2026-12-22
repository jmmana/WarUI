import { css } from 'lit';

/** Combo box chip, helper and error styles. */
export const comboChipStyles = css`
  [part='chips'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs);
    max-inline-size: 100%;
    margin: 0;
    padding: 0;
  }
  :host([chip-layout='single-line']) [part='chips'] {
    flex-wrap: nowrap;
    overflow: hidden;
  }
  [part~='chip'] {
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-xs);
    min-inline-size: 0;
    padding-inline: var(--war-space-xs);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
  }
  [part~='chip'][data-color='primary'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  [part~='chip'][data-color='success'] {
    border-color: var(--war-color-success);
    border-inline-start-width: 0.35rem;
  }
  [part~='chip'][data-color='warning'] {
    border-color: var(--war-color-warning);
    border-inline-start-width: 0.35rem;
  }
  [part~='chip'][data-color='danger'] {
    border-color: var(--war-color-danger);
    border-inline-start-width: 0.35rem;
  }
  [part~='chip'][data-unresolved] {
    border-style: dashed;
    font-style: italic;
  }
  [part='chip-label'] {
    overflow: hidden;
    max-inline-size: var(--war-combo-box-chip-max-width, 10rem);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [part='chip-remove'],
  [part='more'] {
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  [part='more'] {
    flex: none;
    text-decoration: underline;
  }
  [part='overflow'] {
    display: flex;
    flex: 0 0 100%;
    flex-wrap: wrap;
    gap: var(--war-space-xs);
    padding: var(--war-space-xs);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
  }
  [part='checkbox'] {
    display: inline-block;
    inline-size: 1.25em;
    margin-inline-end: var(--war-space-xs);
  }
  [part~='option-action'] {
    font-style: italic;
  }
  [part='helper'],
  [part='error'] {
    display: block;
    font-size: var(--war-font-size-sm);
  }
  [part='error'] {
    color: var(--war-color-danger);
  }
`;
