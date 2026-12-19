import { css } from 'lit';

/** Host, option item, indicator, label position, and layout styles for WarRadioGroup. */
export const radioGroupLayoutStyles = css`
  :host {
    display: block;
    font-size: calc(
      var(--war-radio-group-font-size, var(--war-font-size-md, 1rem)) *
        var(--_font-scale, 1)
    );
  }
  :host([hidden]),
  [hidden] {
    display: none !important;
  }
  .legend {
    font-weight: var(--war-font-weight-bold, 700);
    margin-block-end: var(--war-space-xs);
  }
  .hint,
  .description,
  .note {
    display: block;
    font-size: var(--war-font-size-sm);
    color: var(--war-color-on-surface);
    opacity: 0.8;
  }
  .error {
    display: block;
    color: var(--war-color-danger);
  }
  .warning {
    display: block;
    border-inline-start: 3px solid var(--war-color-warning);
    padding-inline-start: var(--war-space-xs);
  }
  .options {
    display: flex;
    flex-direction: column;
    gap: var(--war-radio-group-gap, var(--war-space-sm));
  }
  .heading {
    font: inherit;
    font-weight: var(--war-font-weight-bold, 700);
    border: 0;
    background: none;
    color: inherit;
    text-align: start;
    padding: 0;
  }
  .set {
    display: contents;
  }
  :host([orientation='horizontal']) .options {
    flex-direction: row;
    flex-wrap: wrap;
  }
  :host([layout='grid']) .options,
  :host([variant='card']) .options,
  :host([variant='plan']) .options,
  :host([variant='tile']) .options {
    display: grid;
    grid-template-columns: var(
      --_columns,
      repeat(auto-fit, minmax(var(--war-radio-group-column-min, 10rem), 1fr))
    );
  }
  :host([layout='inline']),
  :host([layout='inline']) .options,
  :host([layout='inline']) label {
    display: inline;
  }
  :host([data-narrow]) .options {
    display: flex;
    flex-direction: column;
  }
  :host([data-narrow]) .description,
  :host([data-narrow]) .note {
    display: none;
  }
  :host([align-items='center']) label {
    align-items: center;
  }
  :host([equal-height]) .options {
    grid-auto-rows: 1fr;
    align-items: stretch;
  }
  label {
    display: flex;
    align-items: flex-start;
    gap: var(--war-space-xs);
    cursor: pointer;
    touch-action: manipulation;
    min-block-size: var(--war-radio-group-target, 24px);
  }
  label:active {
    transform: scale(0.99);
  }
  label[data-disabled] {
    opacity: 0.5;
    cursor: not-allowed;
  }
  :host([readonly]) label {
    cursor: default;
  }
  :host([readonly]) input {
    accent-color: var(--war-color-border);
  }
  :host([touch-targets]) label {
    min-block-size: var(--war-radio-group-target, 44px);
    min-inline-size: 44px;
  }
  :host([size='sm']) .options {
    font-size: 0.875em;
  }
  :host([size='lg']) .options {
    font-size: 1.25em;
  }
  :host([density='compact']) .options {
    gap: var(--war-space-xs);
  }
  :host([density='spacious']) .options {
    gap: var(--war-space-md, 1rem);
  }
  input[type='radio'] {
    margin: 0;
    margin-block-start: 0.2em;
    inline-size: 1em;
    block-size: 1em;
    flex: none;
    accent-color: var(--war-color-primary);
  }
  :host([indicator-style='check']) input[type='radio'] {
    appearance: none;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    display: inline-grid;
    place-content: center;
  }
  :host([indicator-style='check']) input[type='radio']:checked::before {
    content: '\\2713';
  }
  :host([indicator-position='end']) label,
  :host([label-position='start']) label {
    flex-direction: row-reverse;
    justify-content: flex-end;
  }
  :host([indicator-position='top']) label,
  :host([label-position='below']) label {
    flex-direction: column;
    align-items: center;
  }
  :host([truncate]) .text {
    display: block;
    max-inline-size: var(--war-radio-group-truncate, 12rem);
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
`;
