import { css } from 'lit';

/** Card-free clock styles; the analog face brings its own. */
export const clockStyles = css`
  :host {
    display: block;
    --war-clock-time-default: 2rem;
    --war-clock-size-default: 10rem;
  }
  :host([hidden]) {
    display: none;
  }
  :host([size='sm']) {
    --war-clock-time-default: 1.25rem;
    --war-clock-size-default: 6rem;
  }
  :host([size='lg']) {
    --war-clock-time-default: 3.5rem;
    --war-clock-size-default: 16rem;
  }
  [part='list'] {
    display: grid;
    grid-template-columns: repeat(
      auto-fill,
      minmax(min(100%, var(--war-clock-column, 11rem)), 1fr)
    );
    gap: var(--war-clock-gap, 0.75rem);
  }
  [part='clock'] {
    position: relative;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    max-inline-size: 100%;
    text-align: center;
  }
  [role='listitem'] {
    display: flex;
    min-inline-size: 0;
  }
  [role='listitem'] > [part='clock'] {
    flex: 1;
    padding: 0.75rem;
    border: 1px solid
      var(--war-color-border-subtle, var(--war-color-border, currentColor));
    border-radius: var(--war-radius-md, 0.5rem);
    background: var(--war-color-surface, transparent);
  }
  [role='listitem'] > [data-period='night'] {
    background: var(
      --war-clock-night-background,
      var(--war-color-primary-container, transparent)
    );
    color: var(
      --war-clock-night-color,
      var(--war-color-on-primary-container, inherit)
    );
  }
  [part='label'] {
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-block-size: 1.25rem;
    max-inline-size: 100%;
  }
  .row:has(> .visually-hidden:only-child) {
    min-block-size: 0;
  }
  [part='time'] {
    font-size: var(--war-clock-time-size, var(--war-clock-time-default));
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    line-height: 1.2;
    white-space: nowrap;
  }
  [part='time'].invalid {
    font-size: 1rem;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  [part='period'] {
    font-size: max(0.5em, 0.75rem);
  }
  [part='day-night'] {
    flex: none;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .detail {
    font-size: 0.875rem;
    opacity: 0.85;
  }
  [part='face'] {
    inline-size: var(--war-clock-size, var(--war-clock-size-default));
    max-inline-size: 100%;
    aspect-ratio: 1;
  }
  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
`;
