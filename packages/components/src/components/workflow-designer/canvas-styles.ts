import { css } from 'lit';

export const canvasStyles = css`
  war-diagram {
    flex: 1;
    block-size: 100%;
    min-block-size: 0;
    --war-diagram-node-fill: transparent;
    --war-diagram-node-stroke: transparent;
  }
  war-diagram::part(read-only) {
    display: none;
  }
  .card {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    position: relative;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100%;
    padding: 0.25rem 0.5rem 1.25rem;
    pointer-events: auto;
    cursor: pointer;
    color: var(--war-color-on-surface);
    background: var(--_surface);
    border: 1px solid var(--_line);
    border-radius: var(--war-radius-md, 0.5rem);
    line-height: 1.25;
  }
  .card[data-kind='start'],
  .card[data-kind='end'] {
    border-radius: 2rem;
    padding-inline: 1rem;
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
    gap: 0.25rem;
  }
  .handle {
    min-block-size: 1.25rem;
    min-inline-size: 1.5rem;
    max-inline-size: 5rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.6875rem;
    line-height: 1;
    cursor: crosshair;
    touch-action: none;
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
