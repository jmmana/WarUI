/** `nonDefaultIndicator` and `dirtyIndicator`, and the category badge. */
import { css } from 'lit';

export const indicatorStyles = css`
  [part] .label.war-pg-bold {
    font-weight: 700;
  }
  .mark {
    flex: none;
    background: var(--war-pg-nondefault-color, var(--war-color-primary));
  }
  .mark.dirty {
    background: var(--war-pg-dirty-color, var(--war-color-on-surface));
  }
  .mark-dot {
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-radius: 50%;
  }
  .mark.dirty.mark-dot {
    border-radius: 0;
  }
  .mark-bar {
    position: absolute;
    inset-block: 0.25rem;
    inset-inline-start: 0;
    inline-size: 3px;
  }
  .mark.dirty.mark-bar {
    inset-inline-start: 5px;
  }
  .mark.mark-contains {
    inline-size: 0.5rem;
    block-size: 0.5rem;
    box-sizing: border-box;
    border: 2px solid var(--war-pg-nondefault-color, var(--war-color-primary));
    border-radius: 50%;
    background: transparent;
  }
  .previous {
    color: var(--war-color-on-surface);
    font-size: 0.875em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .previous.strikethrough {
    flex: 0 1 auto;
    min-inline-size: 0;
    max-inline-size: 40%;
  }
  .previous.secondLine {
    display: block;
  }
  .previous.tooltip {
    color: var(--war-color-on-surface);
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .swatch {
    display: inline-block;
    inline-size: 0.75em;
    block-size: 0.75em;
    margin-inline-end: 0.25em;
    border: 1px solid var(--war-color-outline);
  }
  [part='summary'] ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .changes {
    max-block-size: var(--war-property-grid-summary-height, 15rem);
    overflow: auto;
  }
  [part='summary'].side {
    flex: 0 1 16rem;
    min-inline-size: 0;
  }
  [part='summary'].bottom {
    flex: 1 1 100%;
  }
  [part='summary'].popover {
    position: fixed;
    inset: auto;
    margin: 0;
    inline-size: min(24rem, 90vw);
    color: var(--war-color-on-surface);
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-outline);
  }
  [part='summary'] li {
    display: flex;
    gap: var(--war-space-1, 0.25rem);
  }
  [part='summary-entry'] {
    flex: 1;
    display: flex;
    gap: var(--war-space-1, 0.25rem);
    min-inline-size: 0;
    text-align: start;
  }
  :is([part='summary-entry'], [part='summary-revert'], [part='review']) {
    min-block-size: 1.75rem;
    min-inline-size: 1.75rem;
    font: inherit;
    color: var(--war-color-on-surface);
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-outline);
  }
  [part='summary-entry'] :is(.old, .new) {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-inline-size: 35%;
  }
  [part='summary-entry'] .old {
    text-decoration: line-through;
  }
  :is(.dot, .mark).partial {
    box-sizing: border-box;
    border: 2px solid var(--war-pg-nondefault-color, var(--war-color-primary));
    background: transparent;
  }
  .mark.mark-bar.partial {
    border-width: 0;
    background: repeating-linear-gradient(
      var(--war-pg-nondefault-color, var(--war-color-primary)) 0 3px,
      transparent 3px 6px
    );
  }
  [part='unset'],
  [part='explicit'] {
    color: var(--war-color-on-surface-variant);
    font-size: 0.75rem;
    white-space: nowrap;
  }
  [part='name'] {
    position: relative;
  }
  @media (forced-colors: active) {
    .mark {
      background: CanvasText;
    }
    .mark.mark-contains {
      border-color: CanvasText;
      background: transparent;
    }
  }
  [part='badge'] {
    padding-inline: var(--war-space-2, 0.5rem);
    border: 1px solid var(--war-pg-nondefault-color, var(--war-color-primary));
    border-radius: 1rem;
    font-size: 0.8em;
  }
`;
