import { css } from 'lit';

/** Scroll modes, scrollbar looks, sticky column headers and density presets. */
export const layoutOptionStyles = css`
  :host {
    --_kanban-gap: 0.75rem;
    --_kanban-padding: 0.5rem;
    --_kanban-header: 2.5rem;
    --_kanban-card-gap: 0.5rem;
  }
  :host([density='compact']) {
    --_kanban-gap: 0.5rem;
    --_kanban-padding: 0.25rem;
    --_kanban-header: 2rem;
    --_kanban-card-gap: 0.25rem;
  }
  :host([density='spacious']) {
    --_kanban-gap: 1rem;
    --_kanban-padding: 0.75rem;
    --_kanban-header: 3rem;
    --_kanban-card-gap: 0.75rem;
  }
  .war-kanban-shell > .war-kanban {
    gap: var(--war-kanban-column-gap, var(--_kanban-gap));
  }
  :host([horizontal-scroll='hidden']) .war-kanban-shell > .war-kanban {
    overflow-x: hidden;
  }
  :host([scrollbar-style='thin']) .war-kanban {
    scrollbar-width: thin;
  }
  :host([scrollbar-style='hover']) .war-kanban {
    scrollbar-color: transparent transparent;
  }
  :host([scrollbar-style='hover']) .war-kanban:hover,
  :host([scrollbar-style='hover']) .war-kanban:focus-visible {
    scrollbar-color: auto;
  }
  @media (forced-colors: active) {
    :host([scrollbar-style='hover']) .war-kanban {
      scrollbar-color: auto;
    }
  }
  :host([scroll-mode='column']) .war-kanban-column {
    min-block-size: 0;
  }
  :host([scroll-mode='column']) .war-kanban-cards {
    flex-shrink: 1;
    overflow-y: auto;
    max-block-size: var(--war-kanban-column-max-block-size, 32rem);
  }
  :host([scroll-mode='board']) .war-kanban-shell > .war-kanban {
    align-items: flex-start;
    overflow-y: auto;
  }
  :host([scroll-mode='board']) .war-kanban-cards {
    max-block-size: none;
    overflow: visible;
  }
  :host([sticky-column-headers]) .war-kanban-shell > .war-kanban {
    padding-block-start: 0;
  }
  :host([sticky-column-headers]) .war-kanban-column-header {
    position: sticky;
    z-index: 2;
    inset-block-start: var(--_kanban-sticky-offset, 0px);
    border-radius: inherit;
    background: var(--war-kanban-sticky-background, var(--war-color-surface));
  }
  :host([sticky-column-headers]) [data-scrolled] .war-kanban-column-header,
  :host([sticky-column-headers])
    .war-kanban-column[data-scrolled]
    > .war-kanban-column-header {
    box-shadow: 0 4px 6px -4px var(--war-color-border);
  }
  :host([sticky-column-headers]) .war-kanban-card {
    scroll-margin-block-start: calc(
      var(--_kanban-sticky-offset, 0px) +
        var(--war-kanban-header-height, var(--_kanban-header))
    );
  }
`;
