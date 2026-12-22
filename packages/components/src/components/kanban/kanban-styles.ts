import { css } from 'lit';

/** First-paint shell only; columns and cards are styled by the board feature. */
export const kanbanStyles = css`
  :host {
    display: block;
  }
  :host([height-mode='fill-parent']) {
    block-size: 100%;
  }
  .war-kanban-shell {
    display: flex;
    flex-direction: column;
  }
  .war-kanban-shell > .war-kanban {
    display: flex;
    flex: 1 1 auto;
    gap: var(--war-kanban-column-gap, 0.75rem);
    min-block-size: 0;
    overflow-x: auto;
    padding: 4px;
  }
`;
