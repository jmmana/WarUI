import { css } from 'lit';

export const checkboxGroupThemeStyles = css`
  :host([data-war-theme-active='light']) {
    color-scheme: light;
  }
  :host([data-war-theme-active='dark']) {
    color-scheme: dark;
  }
  :host([data-war-theme-active='auto']) {
    color-scheme: light dark;
  }
  :host([data-war-theme-active='light']) [part='fieldset'],
  :host([data-war-theme-active='dark']) [part='fieldset'],
  :host([data-war-theme-active='auto']) [part='fieldset'] {
    background: var(--war-cbg-surface, Canvas);
    color: var(--war-cbg-color, CanvasText);
  }
  :host([data-war-theme-active='high-contrast']) [part='fieldset'] {
    background: Canvas;
    color: CanvasText;
  }
  :host([data-war-theme-active='high-contrast']) [part='option'] {
    border: 2px solid CanvasText;
    padding: 0.5rem;
  }
  :host([data-war-theme-active='high-contrast'])
    [part='option']:focus-within {
    outline: 4px solid Highlight;
  }
  :host([data-war-theme-active='high-contrast'])
    [part='option']:has(input:checked)
    [part='label'] {
    text-decoration: underline;
    font-weight: 700;
  }
  :host([data-war-density-active='compact']) {
    --war-checkbox-group-gap: var(--war-cbg-gap, 0.125rem);
  }
  :host([data-war-density-active='compact']) [part='option'] {
    min-block-size: 1.75rem;
  }
  :host([data-war-density-active='comfortable']) {
    --war-checkbox-group-gap: var(--war-cbg-gap, 0.5rem);
  }
  :host([data-war-density-active='spacious']) {
    --war-checkbox-group-gap: var(--war-cbg-gap, 1rem);
  }
  :host([data-war-density-active='spacious']) [part='option'] {
    min-block-size: 3.5rem;
  }
  [part='options'] {
    gap: var(--war-cbg-gap, var(--war-checkbox-group-gap, 0.5rem));
  }
  :host([palette='categorical']) [data-swatch='0'] {
    --war-cbg-accent: var(
      --war-cbg-palette-1,
      var(--war-color-primary, Highlight)
    );
  }
  :host([palette='categorical']) [data-swatch='1'] {
    --war-cbg-accent: var(
      --war-cbg-palette-2,
      var(--war-color-success, currentColor)
    );
  }
  :host([palette='categorical']) [data-swatch='2'] {
    --war-cbg-accent: var(
      --war-cbg-palette-3,
      var(--war-color-warning, currentColor)
    );
  }
  :host([palette='categorical']) [data-swatch='3'] {
    --war-cbg-accent: var(
      --war-cbg-palette-4,
      var(--war-color-danger, currentColor)
    );
  }
  :host([palette='categorical']) [data-swatch='4'] {
    --war-cbg-accent: var(--war-cbg-palette-5, currentColor);
  }
  :host([palette='sequential']) [data-swatch='0'] {
    --war-cbg-accent: var(
      --war-cbg-palette-1,
      color-mix(in srgb, var(--war-color-primary, Highlight) 55%, Canvas)
    );
  }
  :host([palette='sequential']) [data-swatch='1'] {
    --war-cbg-accent: var(
      --war-cbg-palette-2,
      color-mix(in srgb, var(--war-color-primary, Highlight) 66%, Canvas)
    );
  }
  :host([palette='sequential']) [data-swatch='2'] {
    --war-cbg-accent: var(
      --war-cbg-palette-3,
      color-mix(in srgb, var(--war-color-primary, Highlight) 77%, Canvas)
    );
  }
  :host([palette='sequential']) [data-swatch='3'] {
    --war-cbg-accent: var(
      --war-cbg-palette-4,
      color-mix(in srgb, var(--war-color-primary, Highlight) 88%, Canvas)
    );
  }
  :host([palette='sequential']) [data-swatch='4'] {
    --war-cbg-accent: var(
      --war-cbg-palette-5,
      var(--war-color-primary, Highlight)
    );
  }
  :host([palette='diverging']) [data-swatch='0'] {
    --war-cbg-accent: var(
      --war-cbg-palette-1,
      var(--war-color-primary, Highlight)
    );
  }
  :host([palette='diverging']) [data-swatch='1'] {
    --war-cbg-accent: var(
      --war-cbg-palette-2,
      color-mix(in srgb, var(--war-color-primary, Highlight) 60%, Canvas)
    );
  }
  :host([palette='diverging']) [data-swatch='2'] {
    --war-cbg-accent: var(--war-cbg-palette-3, GrayText);
  }
  :host([palette='diverging']) [data-swatch='3'] {
    --war-cbg-accent: var(
      --war-cbg-palette-4,
      color-mix(in srgb, var(--war-color-danger, currentColor) 60%, Canvas)
    );
  }
  :host([palette='diverging']) [data-swatch='4'] {
    --war-cbg-accent: var(
      --war-cbg-palette-5,
      var(--war-color-danger, currentColor)
    );
  }
  :host([palette]:not([palette=''])) [part='option'] {
    border-inline-start: 0.25rem solid var(--war-cbg-accent);
    padding-inline-start: 0.5rem;
  }
  :host([writing='vertical']) [part='options'] {
    writing-mode: vertical-rl;
    max-block-size: 20rem;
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
