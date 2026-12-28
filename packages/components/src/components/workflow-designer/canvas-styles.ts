import { css } from 'lit';

export const canvasStyles = css`
  war-diagram {
    flex: 1;
    block-size: 100%;
    min-block-size: 0;
    --war-diagram-node-fill: transparent;
    --_war-diagram-node-overflow: visible;
    --war-diagram-node-stroke: transparent;
    --war-diagram-selection: transparent;
    /* The cards outline themselves; a selected connection is still painted. */
    --_war-diagram-connector-selection: var(--war-color-focus-ring, Highlight);
  }
  war-diagram.grid::part(surface) {
    background-image:
      linear-gradient(to right, var(--_grid-line) 1px, transparent 1px),
      linear-gradient(to bottom, var(--_grid-line) 1px, transparent 1px);
    background-size: var(--_grid-size) var(--_grid-size);
    background-position: var(--_grid-at);
  }
  war-diagram.grid {
    --_grid-line: color-mix(in srgb, CanvasText 16%, transparent);
  }
  .edges-above {
    position: absolute;
    overflow: hidden;
    pointer-events: none;
    fill: none;
    stroke: var(--war-color-on-surface, CanvasText);
    stroke-width: 1.5;
  }
  .card[data-noselect] {
    pointer-events: none;
    cursor: default;
  }
  .card[data-locked] {
    border-style: double;
    border-width: 3px;
  }
  .lock {
    flex: none;
    inline-size: 1rem;
    block-size: 1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
  }
  .guide {
    position: absolute;
    z-index: 2;
    pointer-events: none;
    border-color: var(
      --war-workflow-designer-guide,
      var(--war-color-danger, Highlight)
    );
    border-style: solid;
    border-width: 0;
  }
  .guide.x {
    border-inline-start-width: 1px;
  }
  .guide.y {
    border-block-start-width: 1px;
  }
  .guide.dashed {
    border-style: dashed;
  }
  war-diagram::part(read-only) {
    display: none;
  }
  .marquee {
    position: absolute;
    z-index: 2;
    pointer-events: none;
    border: 1px dashed var(--war-color-focus-ring, Highlight);
    background: color-mix(
      in srgb,
      var(--war-color-focus-ring, Highlight) 14%,
      transparent
    );
  }
  .main {
    position: relative;
  }
  .card[data-focused] {
    outline: 3px dashed var(--war-color-focus-ring, Highlight);
    outline-offset: 3px;
  }
  war-diagram[data-no-focus-ring] .card[data-focused] {
    outline: none;
  }
  .card[data-covered] {
    outline: 2px solid var(--war-color-focus-ring, Highlight);
  }
  .card {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    position: relative;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100%;
    padding: 0.25rem 0.75rem;
    pointer-events: auto;
    cursor: pointer;
    /* Shift-click adds to the selection; it must not mark the text. */
    user-select: none;
    color: var(--war-color-on-surface);
    background: var(--_surface);
    border: 1px solid var(--_line);
    border-radius: var(--war-radius-md, 0.5rem);
    line-height: 1.25;
  }
  .card[data-kind='start'],
  .card[data-kind='end'] {
    border-radius: 2rem;
    padding-inline: 1.25rem;
  }
  .card.missing {
    justify-content: center;
    border-style: dashed;
    cursor: default;
    opacity: 0.75;
  }
  .label-editor {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 0.25rem;
    min-inline-size: 0;
  }
  .label-field {
    flex: 1;
    min-inline-size: 0;
    resize: none;
  }
  .card.selected {
    border: 2px solid var(--_accent);
  }
  .card[data-status='running'] {
    border: 2px solid var(--_running);
  }
  .card[data-status='done'] {
    border: 2px solid var(--_done);
  }
  .card[data-status='failed'] {
    border: 2px solid var(--_failed);
  }
  .card[data-status='skipped'] {
    border-style: dashed;
    opacity: 0.7;
  }
  .card .text {
    display: grid;
    flex: 1;
    min-inline-size: 0;
  }
  .card .name,
  .card .type {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .handles {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    display: flex;
    justify-content: center;
    gap: 0.5rem;
    block-size: 0;
    align-items: center;
  }
  /* Left to right: the ways out leave from the side the flow goes to. */
  war-diagram[data-flow='horizontal'] .handles {
    flex-direction: column;
    inset-block: 0;
    inset-inline: auto 0;
    block-size: auto;
    inline-size: 0;
  }
  .handle {
    flex: none;
    box-sizing: border-box;
    inline-size: 0.875rem;
    block-size: 0.875rem;
    min-block-size: 0;
    padding: 0;
    border: 2px solid var(--_accent);
    border-radius: 1rem;
    background: var(--_surface);
    cursor: crosshair;
    touch-action: none;
    opacity: 0;
    pointer-events: none;
  }
  .handle.named {
    inline-size: auto;
    block-size: 1.125rem;
    max-inline-size: 5rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding-inline: 0.375rem;
    border-width: 1px;
    font-size: 0.6875rem;
    line-height: 1;
  }
  .handle.open {
    border-style: dashed;
  }
  .handle.open,
  .card:hover .handle,
  .card.selected .handle,
  .card[data-focused] .handle {
    opacity: 1;
    pointer-events: auto;
  }
  .zoom {
    position: absolute;
    inset-block-start: 0.5rem;
    inset-inline-start: 0.5rem;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 0.125rem;
    padding: 0.125rem;
    background: var(--_surface);
    border: 1px solid var(--_line);
    border-radius: var(--war-radius-md, 0.5rem);
  }
  .zoom button {
    min-inline-size: 1.75rem;
    border-color: transparent;
    padding-inline: 0.5rem;
  }
  .zoom output {
    min-inline-size: 3rem;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .link {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    pointer-events: auto;
    color: var(--war-color-on-surface);
  }
  .branch-name {
    background: var(--_surface);
    padding-inline: 0.25rem;
    font-size: 0.75rem;
  }
  .insert {
    min-block-size: 1.5rem;
    min-inline-size: 1.5rem;
    border-radius: 50%;
    padding: 0;
    line-height: 1;
  }
  .insert[aria-pressed='true'] {
    border: 2px solid var(--_accent);
  }
`;
