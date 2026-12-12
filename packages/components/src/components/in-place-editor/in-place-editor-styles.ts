import { css } from 'lit';

export const inPlaceEditorStyles = css`
  :host {
    display: inline-block;
    --war-in-place-editor-display-bg: none;
    --war-in-place-editor-hover-bg: var(--_border);
    --war-in-place-editor-border: var(--_border);
    --war-in-place-editor-radius: var(--_radius);
    --war-in-place-editor-padding: 0.25rem 0.5rem;
    --war-in-place-editor-focus: var(--_accent);
    --war-in-place-editor-error: var(--war-color-danger, var(--_accent));
    --war-in-place-editor-duration: 150ms;
  }
  .root {
    display: inline-flex;
    flex-direction: column;
    gap: 0.25rem;
    min-inline-size: var(--war-in-place-editor-min-width, 4ch);
  }
  :host([inherit]) .root,
  :host([inherit]) input,
  :host([inherit]) textarea,
  :host([inherit]) select {
    font: inherit;
  }
  .display {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    cursor: pointer;
    padding: var(--war-in-place-editor-padding);
    border-radius: var(--war-in-place-editor-radius);
    background: var(--war-in-place-editor-display-bg);
    min-block-size: var(--_target);
    max-inline-size: 100%;
  }
  :host([truncate]) .display .text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .display:hover {
    background: var(--war-in-place-editor-hover-bg);
  }
  .display:focus-visible,
  .field:focus-visible,
  button:focus-visible {
    outline: 2px solid var(--war-in-place-editor-focus);
    outline-offset: 1px;
  }
  :host([disabled]) .display,
  :host([read-only]) .display {
    cursor: default;
  }
  :host([disabled]) .display {
    opacity: 0.55;
  }
  .empty {
    opacity: 0.65;
    font-style: italic;
  }
  .icon {
    opacity: 0.6;
  }
  .row {
    display: inline-flex;
    align-items: center;
    gap: var(--_gap);
  }
  :host([button-position='below']) .row {
    flex-wrap: wrap;
  }
  .field {
    box-sizing: border-box;
    font: inherit;
    color: inherit;
    background: var(--_surface);
    border: 1px solid var(--war-in-place-editor-border);
    border-radius: var(--war-in-place-editor-radius);
    padding: var(--war-in-place-editor-padding);
    min-block-size: var(--_target);
    inline-size: 100%;
  }
  .field[aria-invalid='true'] {
    border-color: var(--war-in-place-editor-error);
  }
  .richtext {
    min-block-size: 3rem;
  }
  button {
    font: inherit;
    color: inherit;
    background: var(--_surface);
    border: 1px solid var(--war-in-place-editor-border);
    border-radius: var(--war-in-place-editor-radius);
    min-block-size: var(--_target);
    min-inline-size: var(--_target);
    cursor: pointer;
  }
  button[disabled] {
    opacity: 0.5;
    cursor: default;
  }
  .error {
    color: var(--war-in-place-editor-error);
    font-size: 0.875em;
  }
  .warning,
  .counter,
  .status,
  .hint-text {
    font-size: 0.875em;
    opacity: 0.8;
  }
  .tag {
    display: inline-block;
    border: 1px solid var(--war-in-place-editor-border);
    border-radius: 999px;
    padding: 0 0.5rem;
    margin-inline-end: 0.25rem;
  }
  .saved {
    color: var(--_accent);
  }
  :host([data-state='saving']) .root {
    opacity: 0.8;
  }
  @media (prefers-reduced-motion: reduce) {
    .display,
    .field {
      transition: none;
    }
  }
  [data-motion='reduce'] .display,
  [data-motion='reduce'] .field {
    transition: none;
  }
  .kit[data-forced='active'] .field,
  .kit[data-forced='active'] button {
    border-color: var(--_text);
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
`;
