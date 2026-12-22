/** Styles of the variants, semantic palettes, vertical writing and high contrast theme. */
import { css } from 'lit';

export const styles = css`
  :host([palette]) label[data-tone] {
    border-inline-start: 4px solid var(--_tone);
    padding-inline-start: var(--war-space-xs);
  }
  :host([variant='segmented']) .options,
  :host([variant='scale']) .options {
    display: inline-flex;
    flex-direction: row;
    flex-wrap: nowrap;
    gap: 0;
    padding: 2px;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
  }
  :host([variant='button']) .options {
    flex-direction: row;
    flex-wrap: wrap;
  }
  :host([variant='segmented']) label,
  :host([variant='scale']) label,
  :host([variant='button']) label,
  :host([variant='card']) label,
  :host([variant='plan']) label,
  :host([variant='tile']) label,
  :host([variant='swatch']) label {
    position: relative;
    padding: var(--war-space-xs) var(--war-space-sm);
    border-radius: var(--war-radius-sm);
  }
  :host([variant='button']) label,
  :host([variant='card']) label,
  :host([variant='plan']) label,
  :host([variant='tile']) label {
    border: 1px solid var(--war-color-border);
  }
  :host([variant='segmented']) input[type='radio'],
  :host([variant='scale']) input[type='radio'],
  :host([variant='button']) input[type='radio'],
  :host([variant='card']) input[type='radio'],
  :host([variant='plan']) input[type='radio'],
  :host([variant='tile']) input[type='radio'],
  :host([variant='swatch']) input[type='radio'] {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
  :host([variant='segmented']) label[data-checked],
  :host([variant='scale']) label[data-checked],
  :host([variant='button']) label[data-checked] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  :host([variant='segmented']) label[data-checked] :is(.description, .note),
  :host([variant='scale']) label[data-checked] :is(.description, .note),
  :host([variant='button']) label[data-checked] :is(.description, .note) {
    color: inherit;
    opacity: 1;
  }
  :host([variant='card']) label[data-checked],
  :host([variant='plan']) label[data-checked],
  :host([variant='tile']) label[data-checked],
  :host([variant='swatch']) label[data-checked] {
    outline: 3px solid var(--war-color-primary);
  }
  :host([variant]) label:focus-within {
    outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
      var(--war-focus-ring-color, var(--war-color-focus-ring));
  }
  :host([writing-mode='vertical-rl']) .options {
    writing-mode: vertical-rl;
  }
  :host([writing-mode='vertical-lr']) .options {
    writing-mode: vertical-lr;
  }
  :host([theme='high-contrast']) {
    --war-color-border: CanvasText;
    --war-color-on-surface: CanvasText;
    --war-color-surface: Canvas;
    --war-color-primary: Highlight;
    --war-color-on-primary: HighlightText;
  }
  :host([theme='high-contrast']) .description {
    opacity: 1;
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
`;
