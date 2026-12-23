import { css } from 'lit';

export const stepperActionStyles = css`
  .errors {
    border: 2px solid var(--_bad);
    border-radius: var(--_radius);
    padding: 0.5rem;
  }
  .warnings {
    border: 2px dashed var(--_warn);
    border-radius: var(--_radius);
    padding: 0.5rem;
  }
  .errors ul,
  .warnings ul {
    margin: 0;
    padding-inline-start: 1.25rem;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    justify-content: space-between;
    padding-block-start: 0.5rem;
  }
  .actions button {
    padding-inline: 1rem;
  }
  .primary {
    border-color: var(--_accent);
    font-weight: 700;
  }
  .gap {
    padding-inline: 0.5rem;
  }
  .summary {
    font-size: 0.875em;
  }
  :host([unstyled]) .header,
  :host([unstyled]) .actions button {
    all: revert;
  }
  :host([unstyled]) .marker,
  :host([unstyled]) .connector {
    display: none;
  }
  :host([unstyled]) ol {
    display: block;
    list-style: decimal;
    padding-inline-start: 1.5rem;
  }
  :host([unstyled]) li {
    display: list-item;
  }
  :host([unstyled]) .panel {
    border: 0;
    padding: 0;
  }
  .kit[data-forced='active'] .marker {
    border-color: ButtonText;
  }
  .kit[data-forced='active'] [data-status='active'] .marker {
    background: Highlight;
    color: HighlightText;
  }
  @media (forced-colors: active) {
    .marker {
      border-color: ButtonText;
    }
    [data-status='active'] > .header .marker {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
    .connector,
    .bar > span,
    .dots i[data-on] {
      forced-color-adjust: none;
      background: ButtonText;
    }
  }
  @media (prefers-contrast: more) {
    .marker {
      border-width: 3px;
    }
    .header[aria-disabled='true'] {
      opacity: 0.8;
    }
  }
`;
