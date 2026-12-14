import { css } from 'lit';

export const dropdownStyles = css`
  :host {
    --war-popover-padding: var(--war-space-2xs, 0.25rem);
    --war-popover-background: var(
      --war-dropdown-background,
      var(--war-color-surface)
    );
    --war-popover-color: var(--war-dropdown-color, var(--war-color-on-surface));
    --war-popover-border-color: var(
      --war-dropdown-border-color,
      var(--war-color-border)
    );
    --war-popover-radius: var(--war-dropdown-radius, var(--war-radius-md));
  }
  [part~='trigger'],
  [part~='main-action'] {
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-xs);
    min-block-size: var(--war-control-block-size, 2rem);
    padding-inline: var(--war-space-sm);
    background: var(--war-color-surface);
    color: inherit;
  }
  [part='split'] {
    display: inline-flex;
  }
  [part='panel'] {
    min-inline-size: var(--war-dropdown-min-width, 11rem);
  }
  [part='panel'][data-submenus],
  [part='panel'][data-submenus] [part='body'] {
    overflow: visible;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    position: relative;
  }
  [part~='item'] {
    display: flex;
    align-items: center;
    gap: var(--war-space-xs);
    inline-size: 100%;
    min-block-size: var(--war-dropdown-item-height, 2rem);
    border: 0;
    border-radius: var(--war-radius-sm);
    padding-inline: var(--war-space-sm);
    text-align: start;
    text-decoration: none;
    color: inherit;
    cursor: pointer;
    white-space: nowrap;
  }
  [part~='item'][data-active] {
    background: var(--war-dropdown-highlight, var(--war-color-surface-subtle));
  }
  [part~='item'][aria-disabled='true'] {
    color: var(--war-color-on-disabled);
    cursor: default;
  }
  [data-item-tone='danger'] {
    color: var(--war-color-danger);
  }
  [data-item-tone='primary'] {
    color: var(--war-color-primary);
    font-weight: var(--war-font-weight-semibold, 600);
  }
  [data-item-tone='muted'] {
    color: var(--war-color-on-surface-muted);
  }
  [part='icon-cell'],
  [part='switch'] {
    flex: none;
    inline-size: 1.75rem;
    block-size: 1rem;
    border-radius: 999px;
    background: var(--war-color-border);
    position: relative;
    margin-inline-end: 0.5rem;
  }
  [part='switch']::after {
    content: '';
    position: absolute;
    inset-block-start: 0.125rem;
    inset-inline-start: 0.125rem;
    inline-size: 0.75rem;
    block-size: 0.75rem;
    border-radius: 50%;
    background: var(--war-color-surface);
    transition: inset-inline-start 0.1s;
  }
  [part='switch'][data-on] {
    background: var(--war-color-primary);
  }
  [part='switch'][data-on]::after {
    inset-inline-start: 0.875rem;
  }
  li[data-has-actions] {
    display: flex;
    align-items: center;
  }
  li[data-has-actions] > [part~='item'] {
    flex: 1;
  }
  [part='actions'] {
    display: inline-flex;
    gap: 0.25rem;
    opacity: 0;
    padding-inline-end: 0.25rem;
  }
  li:hover > [part='actions'],
  li:focus-within > [part='actions'],
  li[data-has-actions]:has([data-active]) > [part='actions'] {
    opacity: 1;
  }
  [part='action'] {
    font: inherit;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
    border-radius: var(--war-radius-sm, 0.25rem);
    min-inline-size: 1.5rem;
    min-block-size: 1.5rem;
  }
  [part='action']:focus-visible {
    outline: 2px solid var(--war-color-focus-ring);
  }
  [part='check'] {
    inline-size: 1.25rem;
    text-align: center;
    flex: none;
  }
  [part='label'] {
    flex: 1;
    min-inline-size: 0;
    display: flex;
    flex-direction: column;
  }
  [part='description'] {
    font-size: var(--war-font-size-sm);
    color: var(--war-color-on-surface-muted);
    white-space: normal;
  }
  [part='shortcut'],
  [part='meta'] {
    font-size: var(--war-font-size-xs);
    color: var(--war-color-on-surface-muted);
  }
  mark {
    background: transparent;
    color: var(--war-color-primary);
    font-weight: var(--war-font-weight-semibold, 600);
  }
  [role='separator'] {
    border-block-start: 1px solid var(--war-color-border);
    margin-block: var(--war-space-2xs, 0.25rem);
  }
  [part='group-label'] {
    padding: var(--war-space-2xs, 0.25rem) var(--war-space-sm);
    font-size: var(--war-font-size-xs);
    font-weight: var(--war-font-weight-semibold, 600);
    color: var(--war-color-on-surface-muted);
  }
  [data-sticky] [part='group-label'] {
    position: sticky;
    inset-block-start: 0;
    background: var(--war-popover-background);
  }
  button[part='group-label'] {
    inline-size: 100%;
    text-align: start;
    border: 0;
  }
  [part='tree-children'] {
    padding-inline-start: 1rem;
  }

  [part='submenu'] {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 100%;
    min-inline-size: 10rem;
    padding: var(--war-space-2xs, 0.25rem);
    background: var(--war-popover-background);
    border: 1px solid var(--war-popover-border-color);
    border-radius: var(--war-popover-radius);
    box-shadow: 0 0.25rem 1rem color-mix(in srgb, CanvasText 18%, transparent);
    z-index: 1;
  }
  [data-columns] > ul {
    display: grid;
    grid-template-columns: repeat(var(--_columns), minmax(8rem, 1fr));
  }
  [part='cascade'] {
    display: flex;
    align-items: flex-start;
  }
  [part='cascade'] > ul {
    inline-size: var(--_column-width, 11rem);
    border-inline-end: 1px solid var(--war-color-border);
  }
  [part='search'] {
    inline-size: 100%;
    box-sizing: border-box;
    font: inherit;
    color: inherit;
    background: transparent;
    padding: var(--war-space-xs);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
  }
  [part='viewport'] {
    overflow: auto;
    max-block-size: var(--_viewport, none);
  }
  [data-indicator='bar'] [aria-checked='true'],
  [data-indicator='bar'] [aria-selected='true'] {
    box-shadow: inset 3px 0 var(--war-color-primary);
  }
  [data-surface='flat'] {
    box-shadow: none;
  }
  [data-surface='glass'] {
    background: color-mix(
      in srgb,
      var(--war-popover-background) 70%,
      transparent
    );
    backdrop-filter: blur(8px);
  }
  [data-density='compact'] [part~='item'] {
    min-block-size: 1.5rem;
  }
  [data-density='spacious'] [part~='item'] {
    min-block-size: 2.75rem;
  }
  [part='preview'] {
    border-block-start: 1px solid var(--war-color-border);
    padding: var(--war-space-xs);
    font-size: var(--war-font-size-sm);
  }
  @media (forced-colors: active) {
    [part~='item'][data-active] {
      outline: 2px solid Highlight;
    }
  }
`;
