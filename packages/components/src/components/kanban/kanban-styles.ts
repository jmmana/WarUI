import { css } from 'lit';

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
    flex: 1 1 auto;
    min-block-size: 0;
  }
  .war-kanban-shell > header,
  .war-kanban-shell > footer {
    flex: none;
  }
  .war-kanban-header.sticky,
  .war-kanban-footer.sticky {
    position: sticky;
    z-index: 1;
    background: var(
      --war-kanban-sticky-background,
      var(--war-color-surface, Canvas)
    );
  }
  .war-kanban-header.sticky {
    inset-block-start: 0;
  }
  .war-kanban-footer.sticky {
    inset-block-end: 0;
  }
  .war-kanban {
    display: flex;
    gap: var(--war-kanban-column-gap, 1rem);
    overflow-x: auto;
    padding: 4px;
  }
  .war-kanban-column {
    min-inline-size: 0;
    box-shadow: inset 0 0 0 1px var(--war-color-outline, currentColor);
    border-radius: 0.5rem;
    overflow-wrap: anywhere;
  }
  .war-kanban-column-header {
    margin: 0.75rem 0.75rem 0;
    font-size: 1rem;
  }
  .war-kanban-column-header > h2 {
    margin: 0;
    font-size: inherit;
  }
  .war-kanban-column-footer {
    margin: 0 0.75rem 0.75rem;
  }
  .war-kanban-cards {
    display: grid;
    gap: 0.5rem;
    margin: 0.5rem 0.75rem 0.75rem;
    padding-inline-start: 1.25rem;
  }
`;
