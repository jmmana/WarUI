import { css } from 'lit';

/** Host, row and label layout of the checkbox. */
export const checkboxLayoutStyles = css`
  :host {
    display: inline-block;
    color: inherit;
    color-scheme: light dark;
    --war-checkbox-accent-primary: var(--war-color-primary, currentColor);
    --war-checkbox-accent-success: var(--war-color-success, currentColor);
    --war-checkbox-accent-warning: var(--war-color-warning, currentColor);
    --war-checkbox-accent-danger: var(--war-color-danger, currentColor);
    --war-checkbox-accent-neutral: var(--war-color-text, currentColor);
    --war-checkbox-motion: 120ms;
    --war-checkbox-hit-target: 40px;
  }
  :host([theme='light']) {
    color-scheme: light;
  }
  :host([theme='dark']) {
    color-scheme: dark;
  }
  :host([theme='high-contrast']) {
    color-scheme: light dark;
  }
  :host([theme='high-contrast']) [part='indicator'] {
    border-width: 2px;
  }
  @media (prefers-color-scheme: dark) {
    :host([theme='auto']) {
      color-scheme: dark;
    }
  }
  [part='row'] {
    display: flex;
    align-items: flex-start;
    gap: var(--war-checkbox-gap, var(--war-space-sm, 0.5rem));
    max-inline-size: 100%;
  }
  :host([label-position='start']) [part='row'] {
    flex-direction: row-reverse;
  }
  :host([align='center']) [part='row'] {
    align-items: center;
  }
  [part='content'] {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: var(--war-space-2xs, 0.125rem);
    min-inline-size: 0;
  }
  :host([layout='inline']) [part='content'] {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: var(--war-space-sm, 0.5rem);
  }
  [part='label'] {
    display: block;
    min-inline-size: 0;
    overflow-wrap: anywhere;
    cursor: pointer;
  }
  bdi[part='label-text'] {
    unicode-bidi: isolate;
  }
  :host(:not([label-wrap])) [part='label'] {
    white-space: nowrap;
    overflow-wrap: normal;
  }
  [part='description'],
  [part='helper'],
  [part='error'] {
    display: block;
    min-inline-size: 0;
    overflow-wrap: anywhere;
    font-size: var(--war-font-size-sm);
  }
  [part='description'],
  [part='helper'] {
    color: var(--war-color-text-subtle, GrayText);
    font-size: 0.9em;
  }
  [part='required'] {
    color: var(--war-checkbox-required, currentColor);
  }
  [part='error'] {
    color: var(--war-color-danger, currentColor);
  }
  :host(:not([label-position='start'],[layout='inline'])) [part='error'] {
    margin-inline-start: -1.71em;
  }
  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
`;
