import { css } from 'lit';

/** Cards, their labels, details and actions. */
export const cardStyles = css`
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
  .war-kanban-cards[data-long] {
    flex-shrink: 1;
    overflow-y: auto;
    max-block-size: var(--war-kanban-column-max-block-size, 32rem);
    overflow-anchor: none;
  }
  .war-kanban-cards[data-virtual] {
    gap: 0;
  }
  .war-kanban-cards[data-virtual] > .war-kanban-card:last-child {
    margin-block-end: 0;
  }
  .war-kanban-cards[data-virtual] > .war-kanban-card {
    margin-block-end: var(--war-kanban-card-gap, var(--_kanban-card-gap));
  }
  .war-kanban-cards[data-over] {
    background: color-mix(in srgb, var(--war-color-primary) 8%, transparent);
  }
  .war-kanban-cards[data-blocked] {
    background: color-mix(in srgb, var(--war-color-danger) 12%, transparent);
    cursor: not-allowed;
  }
  .war-kanban-space {
    flex: none;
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
  .war-kanban-card[data-movable] {
    cursor: grab;
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
  }
  .war-kanban-card[data-selected] {
    border-color: var(--war-color-primary);
    box-shadow: 0 0 0 1px var(--war-color-primary);
  }
  .war-kanban-card[data-dragged] {
    opacity: 0.4;
  }
  .war-kanban-card[data-pending] {
    opacity: 0.65;
    border-style: dashed;
  }
  .war-kanban-card:has(> .war-kanban-check) {
    padding-inline-start: 2.25rem;
  }
  .war-kanban-check {
    appearance: none;
    border: 2px solid var(--war-color-border);
    border-radius: 0.25rem;
    background: transparent;
    cursor: pointer;
    position: absolute;
    inset-block-start: 0.625rem;
    inset-inline-start: 0.625rem;
    inline-size: 1.125rem;
    block-size: 1.125rem;
    margin: 0;
  }
  .war-kanban-check:checked {
    border-color: var(--war-color-primary);
    background: var(--war-color-primary);
  }
  .war-kanban-check:checked::after {
    content: '';
    position: absolute;
    inset: 0.0625rem 0.25rem 0.1875rem;
    border: solid var(--war-color-on-primary);
    border-width: 0 2px 2px 0;
    rotate: 45deg;
  }
  .war-kanban-labels,
  .war-kanban-chips,
  .war-kanban-meta,
  .war-kanban-people,
  .war-kanban-toolbar,
  .war-kanban-selection {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
  }
  .war-kanban-label {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0 0.375rem;
    border-radius: 0.25rem;
    background: color-mix(in srgb, var(--war-color-on-surface) 9%, transparent);
    font-size: 0.75rem;
  }
  .war-kanban-label[data-variant='outline'] {
    border: 1px solid var(--war-color-outline, currentColor);
    background: transparent;
  }
  .war-kanban-tag-text {
    max-inline-size: 12rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .war-kanban-label i {
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-radius: 50%;
  }
  .war-kanban-details {
    display: grid;
    gap: 0.375rem;
  }
  .war-kanban-meta {
    justify-content: space-between;
    font-size: 0.75rem;
  }
  .war-kanban-people {
    margin-inline-start: auto;
  }
  .war-kanban-due[data-overdue] {
    color: var(--war-color-danger);
    font-weight: 700;
  }
  .war-kanban-progress {
    display: block;
    block-size: 0.25rem;
    border-radius: 999px;
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 12%,
      transparent
    );
    overflow: hidden;
  }
  .war-kanban-progress i {
    display: block;
    block-size: 100%;
    background: var(--war-color-primary);
  }
  .war-kanban-column-actions {
    position: absolute;
    inset-block-start: 0.375rem;
    inset-inline-end: 0.375rem;
    display: flex;
    border-radius: 0.375rem;
    background: var(--war-color-surface);
    opacity: 0;
  }
  .war-kanban-column-header:hover > .war-kanban-column-actions,
  .war-kanban-column-header:focus-within > .war-kanban-column-actions {
    opacity: 1;
  }
  .war-kanban-actions {
    position: absolute;
    inset-block-start: 0.25rem;
    inset-inline-end: 0.25rem;
    display: flex;
    border-radius: 0.375rem;
    background: var(--war-kanban-card-background, var(--war-color-surface));
    opacity: 0;
  }
  .war-kanban-card:hover > .war-kanban-actions,
  .war-kanban-card:focus-within > .war-kanban-actions {
    opacity: 1;
  }
  @media (hover: none) {
    .war-kanban-column-actions {
      position: static;
      margin-inline-start: auto;
      background: none;
      opacity: 1;
    }
    .war-kanban-actions {
      position: static;
      justify-content: flex-end;
      opacity: 1;
    }
  }
`;
