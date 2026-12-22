/**
 * The layout of the light DOM: stacked, horizontal, inline and columns.
 * Everything is inside `:where` for native controls, so a page rule wins.
 */
import { css } from 'lit';

export const baseLayoutStyles = css`
  [data-war-form-body] {
    display: flex;
    flex-direction: column;
    gap: var(--war-form-gap, var(--war-space-lg, 1rem));
  }
  [data-war-form-body] fieldset {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-sm, 0.5rem);
    min-inline-size: 0;
    margin: 0;
    padding: var(--war-space-md, 0.75rem) var(--war-space-lg, 1rem);
    border: 1px solid var(--war-color-border-subtle, #c4c7c5);
    border-radius: var(--war-radius-md, 8px);
  }
  :where([data-war-form-body] legend) {
    padding-inline: var(--war-space-xs, 0.25rem);
    font-weight: 600;
  }
  :where([data-war-form-body] :is(h2, h3, h4, p)) {
    margin: 0;
  }
  :where([data-war-form-body] > :is(button, input[type='submit'], war-button)) {
    align-self: flex-start;
  }
  [data-war-form-body] > input[type='hidden'] {
    display: none;
  }
  [data-war-form-body] :is(div, p):has(> :is(label, input, select, textarea)):not(:has(> [type='submit'])),
  [data-war-form-body] label:has(> :is(input:not([type='checkbox'], [type='radio']), select, textarea)) {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-xs, 0.25rem);
    min-inline-size: 0;
  }
  [data-war-form-body] [data-war-actions],
  [data-war-form-body] > div:has(> :is([type='submit'], war-button[type='submit'])) {
    display: flex;
    flex-flow: row wrap;
    gap: var(--war-space-sm, 0.5rem);
  }
  :where([data-war-form-body] label) {
    font-size: var(--war-font-size-sm, 0.875rem);
    font-weight: 500;
  }
  :where([data-war-form-body] label:has(> :is([type='checkbox'], [type='radio']))) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-sm, 0.5rem);
    font-weight: 400;
  }
  [data-war-form-body] label:has(> :is([type='checkbox'], [type='radio'])) > [data-war-error] {
    flex-basis: 100%;
  }
  :where([data-war-form-body] :is(input:not([type='checkbox'], [type='radio'], [type='range'], [type='submit'], [type='reset'], [type='button'], [type='color']), select, textarea)) {
    box-sizing: border-box;
    min-block-size: 2.5rem;
    max-inline-size: 100%;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--war-color-border, #747775);
    border-radius: var(--war-radius-sm, 6px);
    background: var(--war-color-surface, #fff);
    color: var(--war-color-on-surface, inherit);
    font: inherit;
    font-weight: 400;
  }
  :where([data-war-form-body] [type='checkbox'], [data-war-form-body] [type='radio']) {
    inline-size: 1.125rem;
    block-size: 1.125rem;
    margin: 0;
    accent-color: var(--war-color-primary);
  }
  :where([data-war-form-body] :is(button, input[type='submit'], input[type='reset'])) {
    min-block-size: 2.5rem;
    padding: 0.5rem 1.25rem;
    border: 1px solid var(--war-color-border, #747775);
    border-radius: var(--war-radius-sm, 6px);
    background: transparent;
    color: var(--war-color-on-surface, inherit);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  :where([data-war-form-body] :is(button:not([type]), [type='submit'])) {
    border-color: transparent;
    background: var(--war-color-primary, #6750a4);
    color: var(--war-color-on-primary, #fff);
  }
  [data-war-form-body] :is(button, input)[aria-disabled='true'] {
    opacity: 0.6;
    cursor: progress;
  }
  :where([data-war-form-body] :is(input, select, textarea, button)):focus-visible {
    outline: var(--war-focus-width, 2px) solid var(--war-color-focus-ring, #6750a4);
    outline-offset: 2px;
  }
  @media print {
    [data-war-form-body] [data-war-actions],
    [data-war-form-body] [type='submit'],
    [data-war-form-body] [type='reset'] {
      display: none;
    }
    [data-war-form-body] > * {
      break-inside: avoid;
    }
  }
`;

export const arrangedLayoutStyles = css`
  [data-war-container] {
    container: war-form / inline-size;
  }
  [data-war-form-body][data-war-layout='inline'] {
    flex-flow: row wrap;
    align-items: flex-end;
  }
  @container war-form (min-width: 32rem) {
    [data-war-form-body][data-war-layout='horizontal'] :is(div, p):has(> label):has(> :is(input, select, textarea)),
    [data-war-form-body][data-war-layout='horizontal'] label:has(> :is(input:not([type='checkbox'], [type='radio']), select, textarea)) {
      display: grid;
      grid-template-columns: var(--war-form-label-width, 10rem) minmax(0, 1fr);
      column-gap: var(--war-space-md, 0.75rem);
      align-items: center;
    }
    [data-war-form-body][data-war-layout='horizontal'] :is(div, p):has(> label) > :not(label) {
      grid-column: 2;
    }
    [data-war-form-body][data-war-layout='horizontal'] :is(div, p) > label:first-child {
      grid-column: 1;
    }
    [data-war-form-body][data-war-layout='horizontal'] label > [data-war-error] {
      grid-column: 2;
    }
    [data-war-form-body][data-war-layout='horizontal'] > :is(label:has(> [type='checkbox']), [data-war-actions], div:has(> [type='submit'])) {
      padding-inline-start: calc(var(--war-form-label-width, 10rem) + var(--war-space-md, 0.75rem));
    }
    [data-war-form-body][data-war-columns] {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: start;
    }
    [data-war-form-body][data-war-columns] > :is(fieldset, h2, h3, h4, [data-war-actions], [data-war-span='full'], [data-war-error]),
    [data-war-form-body][data-war-columns] > div:has(> [type='submit']),
    [data-war-form-body][data-war-columns] > :is([data-war-span='2'], [data-war-span='3'], [data-war-span='4']) {
      grid-column: 1 / -1;
    }
    [data-war-form-body][data-war-columns] fieldset[data-war-grid] {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @container war-form (min-width: 48rem) {
    [data-war-form-body][data-war-columns='3'] {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    [data-war-form-body][data-war-columns='4'] {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    [data-war-form-body][data-war-columns='3'] > [data-war-span='2'],
    [data-war-form-body][data-war-columns='4'] > [data-war-span='2'] {
      grid-column: span 2;
    }
    [data-war-form-body][data-war-columns='4'] > [data-war-span='3'] {
      grid-column: span 3;
    }
  }
`;
