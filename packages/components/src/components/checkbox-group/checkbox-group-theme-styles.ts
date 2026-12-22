import { css } from 'lit';

export const checkboxGroupThemeStyles = css`
  [part='options'] {
    gap: var(--war-cbg-gap, var(--war-checkbox-group-gap, 0.5rem));
  }
  :host(:lang(th)) [part='label'],
  :host(:lang(hi)) [part='label'],
  :host(:lang(ar)) [part='label'] {
    line-height: var(--war-cbg-line-height, 1.8);
  }
  :host([data-width='narrow']) [part='options'] {
    grid-template-columns: minmax(0, 1fr) !important;
    grid-auto-flow: row;
  }
  :host([data-width='narrow']) [part='description'],
  :host([data-width='narrow']) [part='tags'] {
    font-size: 0.75em;
  }
  [part='pager'] {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  [part='render-error'],
  [part='feature'][data-state='failed'] {
    color: var(--war-color-danger, currentColor);
  }
`;
