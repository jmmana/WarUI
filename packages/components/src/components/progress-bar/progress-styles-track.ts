import { css } from 'lit';

/** Host, label, track, fill, buffer, and completion state styles for WarProgressBar. */
export const progressTrackStyles = css`
  :host {
    display: block;
    container-type: inline-size;
    font-size: var(--war-progress-bar-font-size, inherit);
  }
  :host([hidden]),
  :host([data-hidden]) {
    display: none;
  }
  .head,
  .meta,
  .legend,
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-xs) var(--war-space-md);
    align-items: baseline;
  }
  .head {
    justify-content: space-between;
    margin-block-end: var(--war-space-xs);
  }
  .heading {
    font-weight: var(--war-font-weight-semibold);
  }
  .description,
  .meta,
  .caption {
    color: var(--war-color-on-surface-subtle);
    font-size: var(--war-font-size-sm);
  }
  .value {
    font-variant-numeric: tabular-nums;
  }
  .track {
    position: relative;
    overflow: hidden;
    block-size: var(--war-progress-bar-track-size, var(--war-space-sm));
    border-radius: var(--war-progress-bar-radius, var(--war-radius-full));
    background: var(--war-progress-bar-track, var(--war-color-border-subtle));
  }
  :host([size='sm']) .track {
    block-size: var(--war-progress-bar-track-size, var(--war-space-xs));
  }
  :host([size='lg']) .track,
  :host([text-position='inside']) .track {
    block-size: var(--war-progress-bar-track-size, var(--war-space-md));
  }
  :host([text-position='inside']) .track {
    min-block-size: 1.5em;
  }
  :host([density='compact']) .head {
    margin: 0;
  }
  :host([density='compact']) .track {
    block-size: var(--war-progress-bar-track-size, var(--war-space-xs));
  }
  :host([density='comfortable']) .head {
    margin-block-end: var(--war-space-md);
  }
  :host([interactive]) .track {
    overflow: visible;
    cursor: pointer;
    touch-action: none;
  }
  :host([interactive]) .track::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    inset-block: calc(50% - 22px);
  }
  .track:focus-visible,
  button:focus-visible,
  .marker:focus-visible,
  .part:focus-visible {
    outline: 2px solid var(--war-color-focus-ring);
    outline-offset: 2px;
  }
  .fill,
  .buffer,
  .range,
  .part,
  .zone {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    transition:
      inline-size var(--war-progress-bar-duration, 180ms)
        var(--war-progress-bar-easing, ease),
      inset-inline-start var(--war-progress-bar-duration, 180ms)
        var(--war-progress-bar-easing, ease);
  }
  .fill {
    display: block;
    border-radius: inherit;
    background: var(--war-progress-bar-fill, var(--war-color-primary));
  }
  .buffer,
  .range {
    background: var(
      --war-progress-bar-buffer,
      var(--war-color-primary-container)
    );
  }
  .zone {
    opacity: 0.25;
  }
  .marker,
  .target,
  .limit {
    position: absolute;
    inset-block: 0;
    inline-size: 3px;
    background: var(--war-color-on-surface);
  }
  .limit {
    background: var(--war-color-danger);
  }
  .inside {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: var(--war-font-size-xs);
    line-height: 1;
  }
  .inside span {
    padding-inline: var(--war-space-xs);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
  :host([status='error']) .fill {
    background: var(--war-progress-bar-error-color, var(--war-color-danger));
  }
  :host([data-state='complete']) .fill {
    background: var(--war-progress-bar-success-color, var(--war-color-success));
  }
  :host([status='paused']) .fill,
  :host([status='cancelled']) .fill,
  :host([disabled]) .fill {
    background: var(--war-color-on-surface-subtle);
  }
  :host([disabled]) {
    opacity: 0.5;
  }
  .status {
    margin-block-start: var(--war-space-xs);
    color: var(--war-progress-bar-error-color, var(--war-color-danger));
  }
  .note {
    margin-block-start: var(--war-space-xs);
  }
`;
