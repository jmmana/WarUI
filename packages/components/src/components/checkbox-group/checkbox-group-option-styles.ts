import { css } from 'lit';

export const checkboxGroupOptionStyles = css`
  :host {
    display: block;
    color: inherit;
  }
  [part='fieldset'] {
    min-inline-size: 0;
    margin: 0;
    border: 0;
    padding: 0;
  }
  [part='group'] {
    display: grid;
    gap: var(--war-checkbox-group-gap, 0.5rem);
  }
  [part='heading'] {
    font: inherit;
    font-weight: 600;
  }
  [part='legend'] {
    font: inherit;
    font-weight: 600;
    padding: 0;
  }
  [part='caption'] {
    margin: 0;
    color: var(--war-color-muted, currentColor);
  }
  [part='options'] {
    display: grid;
    gap: var(--war-checkbox-group-gap, 0.5rem);
  }
  [part='options'] [part='heading'] {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
    background: var(--war-color-surface, Canvas);
  }
  [part='option'] {
    display: flex;
    min-block-size: 2.75rem;
    align-items: center;
    gap: 0.625rem;
  }
  [part='option'][data-label-position='before'] {
    flex-direction: row-reverse;
    justify-content: flex-end;
  }
  [part='option'][data-variant='card'],
  [part='option'][data-variant='button'] {
    border: 1px solid currentColor;
    border-radius: var(--war-radius-medium, 0.5rem);
    padding: 0.75rem;
  }
  [part='option'][data-variant='button'] {
    border-radius: 999px;
    padding-inline: 1rem;
    cursor: pointer;
  }
  [part='option'][data-variant='card']:has(input:checked),
  [part='option'][data-variant='button']:has(input:checked) {
    outline: 2px solid var(--war-color-focus-ring, currentColor);
    outline-offset: 1px;
  }
  [part='option'] {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
    gap: 0.5rem;
  }
  [part='option']:has(input:disabled) {
    opacity: 0.65;
  }
  [part='content'] {
    display: grid;
    gap: 0.125rem;
  }
  [part='description'] {
    color: var(--war-color-muted, currentColor);
    font-size: 0.875em;
  }
  [part='visual'] {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    object-fit: contain;
  }
  input[type='checkbox'] {
    appearance: none;
    display: grid;
    place-content: center;
    inline-size: 1.25em;
    block-size: 1.25em;
    flex: none;
    margin-inline: 0;
    border: 1px solid currentColor;
    border-radius: 0.2em;
    background: transparent;
  }
  input[type='checkbox']::after {
    content: '';
    inline-size: 0.3em;
    block-size: 0.58em;
    border: solid var(--war-color-on-primary, Canvas);
    border-width: 0 0.13em 0.13em 0;
    transform: rotate(45deg) scale(0);
  }
  input[type='checkbox']:checked {
    border-color: var(--war-color-primary, currentColor);
    background: var(--war-color-primary, currentColor);
  }
  input[type='checkbox']:checked::after {
    transform: rotate(45deg) scale(1);
  }
  :host([indicator='circle']) input[type='checkbox'] {
    border-radius: 50%;
  }
  :host([indicator='circle']) input[type='checkbox']::after {
    inline-size: 0.52em;
    block-size: 0.52em;
    border: 0;
    border-radius: 50%;
    background: var(--war-color-on-primary, Canvas);
    transform: scale(0);
  }
  :host([indicator='circle']) input[type='checkbox']:checked::after {
    transform: scale(1);
  }
  :host([indicator='square']) input[type='checkbox'] {
    border-radius: 0;
  }
  [part='option'][data-variant='switch'] input[type='checkbox'] {
    display: block;
    position: relative;
    inline-size: 2.5em;
    block-size: 1.4em;
    border-radius: 999px;
  }
  [part='option'][data-variant='switch'] input[type='checkbox']::before {
    content: '';
    position: absolute;
    inset-block-start: 0.15em;
    inset-inline-start: 0.15em;
    inline-size: 1em;
    block-size: 1em;
    border-radius: 50%;
    background: currentColor;
    transition: transform 120ms ease;
  }
  [part='option'][data-variant='switch'] input[type='checkbox']::after {
    display: none;
  }
  [part='option'][data-variant='switch']
    input[type='checkbox']:checked::before {
    transform: translateX(1.1em);
    background: var(--war-color-on-primary, Canvas);
  }
`;
