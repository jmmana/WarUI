import { css } from 'lit';

export const paginationStyles = css`
  :host {
    display: block;
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  button,
  [part='ellipsis'] {
    display: inline-block;
    min-inline-size: var(--war-control-block-size);
    min-block-size: var(--war-control-block-size);
    text-align: center;
  }
  button,
  select,
  input {
    font: inherit;
    color: inherit;
    background: var(--war-color-surface);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
  }
  select,
  input {
    min-block-size: var(--war-control-block-size);
  }
  input {
    inline-size: 5em;
  }
  button {
    cursor: pointer;
  }
  button[aria-current] {
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
    color: var(--war-color-on-primary);
    font-weight: var(--war-font-weight-semibold);
  }
  button:disabled,
  button[aria-disabled='true'] {
    border-style: dashed;
    color: var(--war-color-on-disabled);
    cursor: default;
  }
  :host(:dir(rtl)) .glyph {
    display: inline-block;
    transform: scaleX(-1);
  }
  .root {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-md);
  }
  .root form,
  .root label {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs);
    margin: 0;
  }
  [part='info'][data-placement='start'] {
    order: -1;
  }
  [part='info'][data-placement='end'] {
    margin-inline-start: auto;
    order: 1;
  }
  [part='info'][data-placement='above'] {
    flex-basis: 100%;
    order: -1;
  }
  [part='info'][data-placement='below'] {
    flex-basis: 100%;
    order: 1;
  }
  [part='error'] {
    color: var(--war-color-danger);
  }
  .live {
    position: absolute;
    overflow: hidden;
    inline-size: 1px;
    block-size: 1px;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
