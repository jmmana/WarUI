import { css } from 'lit';

/** The frame and the outline: what paints first. */
export const workflowStyles = css`
  :host {
    display: block;
    block-size: var(--war-workflow-designer-height, 36rem);
    min-inline-size: 0;
    overflow: auto;
    font-size: var(--war-font-size-sm, 0.875rem);
    --_line: var(--war-color-outline, GrayText);
    --_surface: var(--war-color-surface, Canvas);
    --_accent: var(--war-color-primary, Highlight);
    --_running: var(
      --war-workflow-designer-running,
      var(--war-color-primary, Highlight)
    );
    --_done: var(
      --war-workflow-designer-done,
      var(--war-color-success, currentColor)
    );
    --_failed: var(
      --war-workflow-designer-failed,
      var(--war-color-danger, currentColor)
    );
  }
  .frame {
    display: grid;
    block-size: 100%;
    grid-template-columns: minmax(0, 1fr) auto;
    /* The problems have a fixed row: their late arrival must not move the flow. */
    grid-template-rows:
      auto auto minmax(0, 1fr)
      var(--war-workflow-designer-problems-height, 6rem);
    grid-template-areas: 'bar bar' 'note note' 'main side' 'problems side';
    gap: 0.5rem;
    background: var(--_surface);
  }
  /* The panel keeps its column: selecting a step must not move the flow. */
  .frame.editable {
    grid-template-columns: 12rem minmax(0, 1fr) 16.25rem;
    grid-template-areas: 'bar bar bar' 'note note note' 'tools main side' 'tools problems side';
  }
  .main {
    grid-area: main;
    position: relative;
    display: flex;
    flex-direction: column;
    min-block-size: 0;
    overflow: auto;
    border: 1px solid var(--_line);
    border-radius: var(--war-radius-md, 0.5rem);
  }
  .toolbar {
    grid-area: bar;
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    padding: 0.25rem;
    border-block-end: 1px solid var(--war-color-border, var(--_line));
  }
  .toolbar button {
    padding: 0.25rem 0.625rem;
    border-color: var(--war-color-border, var(--_line));
  }
  .toolbar button:hover:enabled:not([aria-pressed='true']) {
    background: color-mix(in srgb, var(--_accent) 12%, var(--_surface));
  }
  .toolbar button[aria-pressed='true'] {
    background: var(--_accent);
    border-color: var(--_accent);
    color: var(--war-color-on-primary, HighlightText);
  }
  .spacer {
    flex: 1;
  }
  .failure {
    grid-area: note;
  }
  .palette-space {
    grid-area: tools;
    min-block-size: 2rem;
  }
  .problems {
    min-block-size: 0;
    overflow: auto;
  }
  button,
  input,
  select,
  textarea {
    font: inherit;
    color: inherit;
    background: var(--_surface);
    border: 1px solid var(--_line);
    border-radius: var(--war-radius-sm, 0.25rem);
    min-block-size: 1.75rem;
  }
  button {
    cursor: pointer;
  }
  button:disabled {
    cursor: default;
    opacity: 0.5;
  }
  .hint {
    margin: 0.75rem;
  }
  .outline {
    margin: 0;
    padding: 0.5rem;
    list-style: none;
  }
  .outline > li {
    margin-block-end: 0.5rem;
  }
  .icon {
    display: inline-flex;
    flex: none;
  }
  .icon svg {
    stroke-width: 1.75;
    inline-size: 1.25rem;
    block-size: 1.25rem;
  }
  .outline-step {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    inline-size: 100%;
    min-block-size: 2.75rem;
    padding: 0.25rem 0.5rem;
    text-align: start;
  }
  .outline-step[aria-current] {
    border-color: var(--_accent);
    box-shadow: inset 0 0 0 1px var(--_accent);
  }
  .name {
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .type {
    opacity: 0.8;
  }
  .outline .label-editor {
    display: flex;
    flex: 1;
    gap: 0.5rem;
    align-items: center;
  }
  .outline .label-field {
    flex: 1;
  }
  .links {
    margin: 0.25rem 0 0;
    padding-inline-start: 2.25rem;
    list-style: none;
    opacity: 0.85;
  }
  .status,
  .badge {
    border: 1px solid currentColor;
    border-radius: 1rem;
    padding-inline: 0.4rem;
    font-size: 0.75rem;
    font-weight: 600;
    white-space: nowrap;
  }
  .status[data-status='running'] {
    color: var(--_running);
  }
  .status[data-status='done'] {
    color: var(--_done);
  }
  .status[data-status='failed'] {
    color: var(--_failed);
  }
  .status[data-status='skipped'] {
    border-style: dashed;
  }
  .badge {
    color: var(--_failed);
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .frame.narrow {
    display: flex;
    flex-direction: column;
    block-size: auto;
    min-block-size: 100%;
  }
  .narrow .main {
    flex: none;
    block-size: 22rem;
  }
  .narrow > * {
    flex-shrink: 0;
  }
`;
