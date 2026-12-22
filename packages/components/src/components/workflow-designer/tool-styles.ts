import { css } from 'lit';

export const toolStyles = css`
  .toolbar {
    grid-area: bar;
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
  .toolbar button {
    padding-inline: 0.625rem;
  }
  .toolbar [aria-pressed='true'] {
    border-color: var(--_accent);
    box-shadow: inset 0 -2px 0 var(--_accent);
  }
  .spacer {
    flex: 1;
  }
  .palette {
    grid-area: tools;
    min-block-size: 0;
    overflow: auto;
    padding: 0.125rem;
  }
  .palette summary {
    cursor: pointer;
    font-weight: 600;
    min-block-size: 1.75rem;
  }
  .palette input {
    inline-size: 100%;
  }
  .palette h3 {
    margin: 0.5rem 0 0.25rem;
    font-size: 0.75rem;
    opacity: 0.8;
  }
  .palette ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.25rem;
  }
  .palette-item {
    inline-size: 100%;
    min-block-size: 2.25rem;
    padding-inline: 0.5rem;
    text-align: start;
    cursor: grab;
  }
  .connect-hint {
    grid-area: note;
    margin: 0;
    padding: 0.375rem 0.5rem;
    border: 1px dashed var(--_accent);
    border-radius: var(--war-radius-sm, 0.25rem);
  }
  .narrow .palette {
    overflow: visible;
  }
`;
