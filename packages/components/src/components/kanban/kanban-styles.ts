import { css } from 'lit';

/** What the first render needs: the board, its columns and their cards. */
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
    gap: var(--war-kanban-column-gap, var(--_kanban-gap));
    min-block-size: 0;
    overflow-x: auto;
    padding: 4px;
  }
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
  .war-kanban-sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  /* The boundary takes no layout space, so the column weights stay exact. */
  .war-kanban-column {
    display: flex;
    flex-direction: column;
    position: relative;
    min-inline-size: 0;
    min-block-size: max-content;
    border-radius: 0.75rem;
    background: var(
      --war-kanban-column-background,
      color-mix(
        in srgb,
        var(--war-color-on-surface) 4%,
        var(--war-color-surface)
      )
    );
    overflow-wrap: anywhere;
  }
  .war-kanban-column::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 1px solid var(--war-color-border-subtle);
    border-radius: inherit;
    pointer-events: none;
  }
  .war-kanban-column-header {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.5rem 0.5rem 0;
    min-block-size: var(--war-kanban-header-height, var(--_kanban-header));
    font-size: 1rem;
  }
  .war-kanban-column-header > h2,
  .war-kanban-column-header > .war-kanban-input {
    flex: 1;
    min-inline-size: 0;
    margin: 0;
    padding-inline: 0.25rem;
    font-size: inherit;
  }
  .war-kanban-column-footer {
    margin: 0 0.75rem 0.75rem;
  }
  .war-kanban-cards {
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
    gap: var(--war-kanban-card-gap, var(--_kanban-card-gap));
    min-block-size: var(--_kanban-min-body, 2.75rem);
    margin: 0;
    padding: var(--war-kanban-column-padding, var(--_kanban-padding));
    list-style: none;
  }
  .war-kanban-card {
    position: relative;
    display: flex;
    flex: none;
    flex-direction: column;
    gap: 0.375rem;
    padding: 0.625rem 0.75rem;
    border: 1px solid var(--war-color-border-subtle);
    border-radius: 0.5rem;
    background: var(--war-kanban-card-background, var(--war-color-surface));
    box-shadow: 0 1px 2px
      color-mix(in srgb, var(--war-color-on-surface) 10%, transparent);
    font-size: 0.875rem;
  }
`;
