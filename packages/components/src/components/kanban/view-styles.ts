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
  :host([orientation='vertical']) .war-kanban-shell > .war-kanban,
  :host([orientation='vertical']) .war-kanban-group-columns {
    flex-direction: column;
    align-items: stretch;
  }
  :host([orientation='vertical']) .war-kanban-shell > .war-kanban {
    overflow: hidden auto;
  }
  :host([orientation='vertical']) .war-kanban-column {
    display: grid;
    min-block-size: max-content;
    grid-template-columns: minmax(8rem, 12rem) minmax(0, 1fr);
    grid-auto-rows: min-content;
    inline-size: auto;
  }
  :host([orientation='vertical']) .war-kanban-column > * {
    grid-column: 2;
  }
  :host([orientation='vertical']) .war-kanban-column > header {
    grid-column: 1;
    grid-row: 1 / span 4;
    align-self: start;
    position: sticky;
    inset-inline-start: 0;
  }
  :host([orientation='vertical'][lane-header-position='top']) .war-kanban-column {
    grid-template-columns: minmax(0, 1fr);
  }
  :host([orientation='vertical'][lane-header-position='top'])
    .war-kanban-column
    > * {
    grid-column: 1;
    grid-row: auto;
  }
  :host([orientation='vertical']) .war-kanban-cards {
    flex-direction: row;
    overflow: auto hidden;
    max-block-size: none;
  }
  :host([orientation='vertical']) .war-kanban-cards > li {
    flex: 0 0 var(--war-kanban-card-width, 16rem);
  }
  :host([orientation='vertical']) .war-kanban-column[data-collapsed] > header {
    grid-row: 1;
    flex-direction: row;
  }
  :host([orientation='vertical']) .war-kanban-column[data-collapsed] h2 {
    writing-mode: horizontal-tb;
  }
`;
