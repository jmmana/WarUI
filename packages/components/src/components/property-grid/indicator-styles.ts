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
