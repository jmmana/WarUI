import { css } from 'lit';

export const toolStyles = css`
  .palette {
    grid-area: tools;
    min-block-size: 0;
    overflow: auto;
    padding: 0.125rem;
  }
  .palette * {
    box-sizing: border-box;
  }
  .palette summary {
    cursor: pointer;
    font-weight: 600;
    min-block-size: 1.75rem;
  }
  .palette input {
    inline-size: 100%;
    min-block-size: 2.25rem;
    margin-block-start: 0.25rem;
    padding: 0.375rem 0.625rem;
    border-radius: var(--war-radius-md, 0.5rem);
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
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-block-size: 2.25rem;
    padding-inline: 0.5rem;
    text-align: start;
    cursor: grab;
  }
  .connect-hint {
    grid-area: main;
    align-self: end;
    z-index: 1;
    margin: 0.5rem;
    background: var(--_surface);
    padding: 0.375rem 0.5rem;
    border: 1px dashed var(--_accent);
    border-radius: var(--war-radius-sm, 0.25rem);
  }
  .narrow .palette {
    overflow: visible;
  }
  .notice {
    grid-area: note;
    margin: 0;
  }
  .bridge-prompt {
    color: var(--war-color-on-surface, CanvasText);
    background: var(--_surface);
    border: 1px solid var(--_line);
    border-radius: var(--war-radius-md, 0.5rem);
    padding: 1rem;
  }
  .bridge-prompt p {
    margin: 0 0 0.5rem;
    font-weight: 600;
  }
  .bridge-prompt label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-block-size: 1.75rem;
  }
  .bridge-prompt input {
    min-block-size: 0;
  }
  .bridge-prompt button {
    margin-block-start: 0.75rem;
    margin-inline-end: 0.5rem;
    padding-inline: 0.75rem;
  }
`;
