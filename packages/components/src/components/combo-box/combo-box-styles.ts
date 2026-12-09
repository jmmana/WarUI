import { css } from 'lit';

export const comboBoxStyles = css`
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
  :host([data-invalid]) [part='input'] {
    border-color: var(--war-color-danger);
  }
  [part='input']:focus-visible,
  [part~='chip']:focus-visible {
    outline: var(--war-focus-width) solid var(--war-color-focus-ring);
    outline-offset: 2px;
  }
  [part~='option-active'] {
    box-shadow: inset 0.25rem 0 0 var(--war-color-focus-ring);
  }
  @media (pointer: coarse) {
    [part~='option'],
    [part='chip-remove'],
    [part='clear'] {
      min-block-size: 44px;
      min-inline-size: 44px;
    }
  }
  @media (forced-colors: active) {
    [part~='option-active'] {
      background: Highlight;
      color: HighlightText;
    }
    [part~='chip'] {
      border-color: CanvasText;
    }
  }
`;
