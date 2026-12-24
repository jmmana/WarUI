import { css } from 'lit';

/** The time columns and the Now button. */
export const timeFieldStyles = css`
  [part='time'] .columns {
    display: flex;
    gap: var(--war-space-xs, 0.25rem);
    justify-content: center;
  }
  [part='time'] .column {
    display: flex;
    flex-direction: column;
    max-block-size: max(var(--war-time-column-height, 14rem), 7.5rem);
    overflow: auto;
    scroll-behavior: var(--war-time-column-scroll, smooth);
  }
  @media (prefers-reduced-motion: reduce) {
    [part='time'] .column {
      scroll-behavior: auto;
    }
  }
  [part='time'] .column button {
    flex: none;
  }
  [part='time'] [aria-selected='true'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  [part='option-reason'] {
    display: block;
    font-size: var(--war-font-size-xs, 0.75rem);
  }
  [part~='segments'] {
    display: flex;
    flex: 1;
    align-items: center;
    padding-inline: var(--war-space-sm, 0.5rem);
  }
  [part='segment'] {
    padding-inline: 0.0625rem;
    font-variant-numeric: tabular-nums;
  }
  :host([dir='auto']) {
    direction: inherit;
  }
  [part='offsets'] {
    display: grid;
    gap: var(--war-space-xs, 0.25rem);
  }
  [part='offset'][aria-pressed='true'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  [part='endpoints'] {
    display: flex;
    gap: var(--war-space-xs, 0.25rem);
  }
  [part='endpoint'] {
    flex: 1;
  }
  [part='endpoint'][aria-selected='true'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  [part='actions'] {
    display: flex;
    justify-content: flex-end;
    gap: var(--war-space-sm, 0.5rem);
  }
  [part='apply'],
  [part='cancel'],
  [part='now'] {
    inline-size: 100%;
  }
`;
