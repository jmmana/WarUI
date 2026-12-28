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
  [part='value'] {
    position: relative;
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
    position: absolute;
    inset-block-start: 100%;
    inset-inline-start: 0;
    z-index: 1;
    max-inline-size: 100%;
    padding: var(--war-space-1, 0.25rem);
    border: 1px solid var(--war-color-outline);
    background: var(--war-color-surface);
    visibility: hidden;
  }
  [part~='row']:hover .previous.tooltip,
  [part~='row']:focus-within .previous.tooltip {
    visibility: visible;
  }
  .swatch {
    display: inline-block;
    inline-size: 0.75em;
    block-size: 0.75em;
    margin-inline-end: 0.25em;
    border: 1px solid var(--war-color-outline);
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
