import { css } from 'lit';

export const virtualScrollerStickyRailStyles = css`
  .slot {
    position: absolute;
    inset-inline: 0;
    overflow: hidden;
  }
  .slot-header {
    inset-block-start: 0;
  }
  .slot-footer {
    inset-block-end: 0;
  }
  .sticky {
    position: sticky;
    inset-block-start: var(--war-vs-top, 0);
    z-index: 3;
    margin-block: var(--war-vs-pad, 0) calc(-1 * var(--war-vs-pad, 0));
    background: var(--_surface);
  }
  .stack[data-last] {
    will-change: transform;
  }
  .stickybottom {
    position: sticky;
    inset-block-end: var(--war-vs-bottom, 0);
    z-index: 3;
    background: var(--_surface);
  }
  :host([orientation='horizontal']) .sticky {
    inset-block-start: auto;
    inset-inline-start: var(--war-vs-top, 0);
    margin-block: 0;
    margin-inline: var(--war-vs-pad, 0) calc(-1 * var(--war-vs-pad, 0));
    inline-size: max-content;
  }
  .item[data-kind='header'] {
    font-weight: 600;
  }
  .twisty {
    all: unset;
    cursor: pointer;
    inline-size: 1.25em;
    display: inline-block;
  }
  .rail {
    position: absolute;
    inset-block: 8px;
    inset-inline-end: 4px;
    z-index: 4;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    font-size: 0.7em;
  }
  :host([index-position='start']) .rail {
    inset-inline-end: auto;
    inset-inline-start: 4px;
  }
  :host([orientation='horizontal']) .rail {
    inset-block: auto 4px;
    inset-inline: 8px;
    flex-direction: row;
  }
  .rail button {
    all: unset;
    cursor: pointer;
    padding: 0 4px;
    color: var(--_text);
  }
  .rail button[data-empty] {
    opacity: 0.4;
  }
  .rail button[data-active] {
    font-weight: 700;
    color: var(--_accent);
  }
  .bubble {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-end: 40px;
    z-index: 5;
    padding: 8px 14px;
    border-radius: 8px;
    background: var(--_surface);
    border: 1px solid var(--war-virtual-scroller-border);
    color: var(--_text);
  }
`;
