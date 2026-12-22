import { css } from 'lit';

/** The host, the toolbar, the dialog and the loading and error messages. */
export const schedulerStyles = css`
  :host {
    display: block;
    container-type: inline-size;
    color: var(--war-color-on-surface);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  :host([hidden]) {
    display: none;
  }
  button {
    font: inherit;
    color: inherit;
    cursor: pointer;
  }
  button:focus-visible,
  [tabindex]:focus-visible {
    outline: 2px solid var(--war-color-focus-ring);
    outline-offset: -2px;
  }
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-sm, 0.5rem);
    padding-block-end: var(--war-space-sm, 0.5rem);
  }
  .nav,
  .views {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
  .title {
    flex: 1;
    margin: 0;
    font-size: var(--war-font-size-md, 1rem);
    font-weight: 600;
  }
  .toolbar button,
  .message button,
  .details-close {
    min-block-size: 2rem;
    min-inline-size: 2rem;
    padding: 0.25rem 0.625rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md, 0.375rem);
    background: var(--war-color-surface);
  }
  .views button[aria-pressed='true'] {
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  .rtl .arrow {
    display: inline-block;
    transform: scaleX(-1);
  }
  .frame {
    position: relative;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md, 0.375rem);
    background: var(--war-color-surface);
    overflow: hidden;
  }
  .message {
    display: grid;
    place-content: center;
    justify-items: center;
    gap: var(--war-space-sm, 0.5rem);
    min-block-size: var(--war-scheduler-height, 36rem);
    margin: 0;
    padding: var(--war-space-md, 1rem);
    text-align: center;
  }
  .busy {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    z-index: 4;
    padding: 0.25rem 0.5rem;
    background: var(--war-color-surface);
  }
  dialog {
    inline-size: min(28rem, calc(100vw - 2rem));
    padding: var(--war-space-md, 1rem);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-lg, 0.5rem);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
  dialog::backdrop {
    background: color-mix(in srgb, var(--war-color-on-surface) 40%, transparent);
  }
  .details-close {
    display: block;
    margin-inline-start: auto;
    margin-block-end: var(--war-space-sm, 0.5rem);
  }
  .sr-only,
  .hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
