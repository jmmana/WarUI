import { css } from 'lit';

/** Styles for the theme preset group of the picker. */
export const themePresetStyles = css`
  [part='relative'] {
    font-size: 0.875em;
  }
  .with-presets[data-preset-layout='side'] {
    display: flex;
    gap: 0.75rem;
    align-items: flex-start;
  }
  [part='presets'] {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    max-block-size: 20rem;
    overflow: auto;
  }
  [data-preset-layout='footer'] [part='presets'] {
    flex-direction: row;
    flex-wrap: wrap;
  }
  [part='presets'] button {
    font: inherit;
    color: inherit;
    text-align: start;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 0.25rem;
    padding: 0.25rem 0.5rem;
    min-block-size: 2rem;
  }
  [part='presets'] button[aria-pressed='true'] {
    border-color: var(--war-color-on-surface);
    font-weight: 600;
  }
  [part='presets'] button small {
    display: block;
    opacity: 0.75;
  }
  [part='preset-group'] {
    font-size: 0.75em;
    text-transform: uppercase;
    border-block-start: 1px solid var(--war-color-border);
    padding-block-start: 0.25rem;
  }
  .panel[data-variant='mobile'] .with-presets {
    display: block;
  }
  .panel[data-variant='mobile'] [part='presets'] {
    flex-direction: row;
    overflow-x: auto;
    white-space: nowrap;
  }
`;
