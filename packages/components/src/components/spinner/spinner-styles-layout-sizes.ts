import { css } from 'lit';

/** layout sizes rules of the spinner component. */
export const SPINNER_LAYOUT_SIZES_STYLES = css`
  :host([inline]) {
    --war-spinner-size: 1em;
    vertical-align: var(--war-spinner-valign, baseline);
    margin-inline: 0.25em;
    line-height: 0;
  }
  :host([size='xs']) {
    --war-spinner-size: 1rem;
    --war-spinner-label-size: var(--war-font-size-xs, 0.75rem);
  }
  :host([size='sm']) {
    --war-spinner-size: 1.5rem;
    --war-spinner-label-size: var(--war-font-size-xs, 0.75rem);
  }
  :host([size='lg']) {
    --war-spinner-size: 3rem;
    --war-spinner-label-size: var(--war-font-size-md, 1rem);
  }
  :host([size='xl']) {
    --war-spinner-size: 4rem;
    --war-spinner-label-size: var(--war-font-size-lg, 1.125rem);
  }
  :host([fill]),
  :host([align]) {
    display: flex;
    flex: 1 1 auto;
    align-self: stretch;
    justify-self: stretch;
    align-items: center;
    justify-content: center;
    inline-size: 100%;
    block-size: 100%;
    min-block-size: var(--war-spinner-size);
  }
  :host([align='start']) {
    justify-content: flex-start;
  }
  :host([align='end']) {
    justify-content: flex-end;
  }
  :host([align='top']) {
    align-items: flex-start;
  }
  :host([align='bottom']) {
    align-items: flex-end;
  }
  :host([data-relative]) {
    display: flex;
    inline-size: var(--war-spinner-relative-size);
  }
  :host([data-relative]) .unit,
  :host([data-relative]) .stage {
    inline-size: 100%;
  }
  :host([data-relative]) .ring {
    block-size: auto;
  }
  .unit {
    display: inline-flex;
    align-items: center;
    gap: var(--war-spinner-gap, var(--war-space-xs));
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  .unit.top {
    flex-direction: column-reverse;
  }
  .unit.bottom {
    flex-direction: column;
  }
  .unit.start {
    flex-direction: row-reverse;
  }
`;
