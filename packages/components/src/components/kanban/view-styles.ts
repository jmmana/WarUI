import { css } from 'lit';

/** Groups of sub-columns: the shared header, and two sticky tiers. */
export const viewStyles = css`
  .war-kanban-group {
    display: flex;
    flex-direction: column;
    flex: none;
    min-block-size: 0;
  }
  .war-kanban-group-columns {
    display: flex;
    flex: 1;
    min-block-size: 0;
    gap: var(--war-kanban-column-gap, var(--_kanban-gap));
  }
  .war-kanban-group-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding-inline: var(--war-kanban-column-padding, var(--_kanban-padding));
    block-size: var(--war-kanban-header-height, var(--_kanban-header));
    flex: none;
  }
  .war-kanban-group-header h2 {
    margin: 0;
    font-size: var(--war-font-size-md);
  }
  :host([scroll-mode='board']) .war-kanban-group-columns {
    align-items: flex-start;
    flex: none;
  }
  :host([sticky-column-headers]) .war-kanban-group-header {
    position: sticky;
    z-index: 3;
    inset-block-start: var(--_kanban-sticky-offset, 0px);
    background: var(--war-kanban-sticky-background, var(--war-color-surface));
  }
  :host([sticky-column-headers]) .war-kanban-group .war-kanban-column-header {
    inset-block-start: calc(
      var(--_kanban-sticky-offset, 0px) +
        var(--war-kanban-header-height, var(--_kanban-header))
    );
  }
`;
