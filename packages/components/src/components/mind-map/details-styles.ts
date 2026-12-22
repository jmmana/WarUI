import { css } from 'lit';

export const detailsStyles = css`
  .details {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    display: flex;
    flex-direction: column;
    gap: var(--war-space-sm);
    inline-size: 17rem;
    padding: var(--war-space-sm);
    overflow: auto;
    border-inline-start: var(--war-border-width, 1px) solid
      var(--war-color-border);
    background: var(--war-color-surface);
    font-size: var(--war-font-size-sm);
  }
  @container (max-width: 36rem) {
    .details {
      inset-block-start: auto;
      inset-inline: 0;
      inline-size: auto;
      max-block-size: 70%;
      border-inline-start: 0;
      border-block-start: var(--war-border-width, 1px) solid
        var(--war-color-border);
    }
  }
  .details-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--war-space-sm);
    overflow-wrap: anywhere;
  }
  .details button {
    min-inline-size: 2rem;
    min-block-size: 2rem;
    border: 0;
    border-radius: var(--war-radius-md);
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--war-font-size-lg);
    cursor: pointer;
  }
  .details label:not(.swatch) {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-xs);
  }
  .details textarea,
  .details input:not([type='radio']) {
    inline-size: 100%;
    min-block-size: 2rem;
    padding: var(--war-space-xs);
    border: var(--war-border-width, 1px) solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
    resize: vertical;
  }
  .details input[aria-invalid='true'] {
    border-color: var(--war-color-danger);
  }
  .error {
    margin: 0;
    color: var(--war-color-danger);
  }
  fieldset {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-xs);
    margin: 0;
    padding: 0;
    border: 0;
  }
  legend {
    padding: 0;
    margin-block-end: var(--war-space-xs);
  }
  .swatch {
    position: relative;
    inline-size: 2rem;
    block-size: 2rem;
  }
  .swatch input {
    position: absolute;
    inset: 0;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }
  .swatch span {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    border: 2px solid var(--war-color-border);
    border-radius: var(--war-radius-full);
    pointer-events: none;
  }
  .swatch span:not([style]) {
    border-style: dashed;
  }
  .swatch input:checked + span {
    box-shadow:
      0 0 0 2px var(--war-color-surface),
      0 0 0 4px var(--war-color-on-surface);
  }
  .swatch input:focus-visible + span {
    outline: var(--war-focus-width) solid var(--war-color-focus-ring);
    outline-offset: 4px;
  }
`;
