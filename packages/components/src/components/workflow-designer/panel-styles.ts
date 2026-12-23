import { css } from 'lit';

export const propertyStyles = css`
  .properties {
    grid-area: side;
    inline-size: 16rem;
    min-block-size: 0;
    overflow: auto;
    padding: 0.125rem;
  }
  .properties h3 {
    margin: 0 0 0.5rem;
    font-size: 1rem;
    overflow-wrap: anywhere;
  }
  .properties small {
    font-weight: normal;
    opacity: 0.8;
  }
  .field {
    display: grid;
    gap: 0.25rem;
    margin-block-end: 0.625rem;
  }
  .field.boolean {
    grid-template-columns: 1fr auto;
  }
  .field.boolean small {
    grid-column: 1 / -1;
  }
  .field input:not([type='checkbox']),
  .field select,
  .field textarea {
    inline-size: 100%;
    min-inline-size: 0;
  }
  [aria-invalid='true'] {
    border-color: var(--_failed);
  }
  .field .error {
    color: var(--_failed);
    opacity: 1;
  }
  fieldset {
    margin: 0 0 0.625rem;
    padding: 0.5rem;
    border: 1px solid var(--_line);
    border-radius: var(--war-radius-sm, 0.25rem);
    min-inline-size: 0;
  }
  .branch {
    display: flex;
    gap: 0.25rem;
    margin-block-end: 0.25rem;
  }
  .branch input {
    flex: 1;
    min-inline-size: 0;
  }
  .narrow .properties {
    inline-size: auto;
    overflow: visible;
  }
`;

export const problemStyles = css`
  .problems {
    grid-area: problems;
    max-block-size: 8rem;
    overflow: auto;
  }
  .problems h3 {
    margin: 0 0 0.25rem;
    font-size: 0.875rem;
  }
  .problems ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .problems button {
    inline-size: 100%;
    border: 0;
    border-inline-start: 3px solid var(--_failed);
    border-radius: 0;
    margin-block-end: 2px;
    padding-inline: 0.5rem;
    text-align: start;
  }
  .problems [data-severity='warning'] button {
    border-inline-start-style: dashed;
  }
  .problems button:disabled {
    opacity: 1;
  }
`;
