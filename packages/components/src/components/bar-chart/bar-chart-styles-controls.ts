/** Toolbar, context menu and keyboard help styles of `war-bar-chart`. */
import { css } from 'lit';

export const controlStyles = css`
  .badge {
    font-size: 0.65rem;
    border-radius: 8px;
    padding: 0 4px;
    background: var(--war-color-danger);
    color: var(--war-color-surface);
  }
  .separator {
    align-self: stretch;
    border-inline-start: 1px solid var(--war-color-border);
  }
  .war-menu {
    position: absolute;
    z-index: 10;
    min-width: 11rem;
    margin: 0;
    padding: 4px;
    border: 1px solid var(--war-color-border);
    border-radius: 6px;
    background: var(
      --war-barchart-toolbar-background,
      var(--war-color-surface)
    );
    color: var(--war-barchart-toolbar-color, var(--war-color-on-surface));
    box-shadow: 0 4px 16px
      color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
  }
  .war-menu strong {
    display: block;
    padding: 4px 8px;
  }
  .war-menu button {
    display: grid;
    grid-template-columns: 1.25rem 1fr auto;
    width: 100%;
    gap: 6px;
    padding: 6px 8px;
    border: 0;
    font: inherit;
    text-align: start;
    background: none;
    color: inherit;
  }
  .war-menu button:hover:not(:disabled),
  .war-menu button:focus-visible {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  .war-menu button:disabled {
    opacity: 0.4;
  }
  .submenu {
    padding-inline-start: 1.25rem;
  }
  .war-menu.help {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 4px 8px;
    top: 8px;
    right: 8px;
    padding: 8px;
  }
  .help dd {
    margin: 0;
  }
  @media (forced-colors: active) {
    .tool,
    .war-menu {
      border: 1px solid ButtonText;
    }
    .tool[aria-pressed='true'],
    .war-menu button:focus-visible {
      background: Highlight;
      color: HighlightText;
    }
  }
  /* Public tokens, applied only where they are set. */
  .key-help {
    top: 8px;
    left: 8px;
    padding: 8px;
  }
  .key-help th {
    text-align: start;
    padding-inline-end: 8px;
  }
  .war-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-barchart-toolbar-gap, 2px);
    padding: 2px;
    justify-content: flex-end;
    color: var(--war-barchart-toolbar-color, var(--war-color-on-surface));
    background: var(--war-barchart-toolbar-background, transparent);
  }
  .war-toolbar.start {
    justify-content: flex-start;
  }
  .war-toolbar.center {
    justify-content: center;
  }
  .war-toolbar.left,
  .war-toolbar.right {
    float: left;
    flex-direction: column;
    width: 44px;
  }
  .war-toolbar.right {
    float: right;
  }
  .war-toolbar.floating {
    box-shadow: 0 2px 8px
      color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
    border-radius: 6px;
  }
  .war-toolbar.overlay {
    position: absolute;
    z-index: 2;
    top: 4px;
    right: 4px;
    float: none;
    background: var(
      --war-barchart-toolbar-background,
      color-mix(in srgb, var(--war-color-surface) 85%, transparent)
    );
  }
  .war-toolbar.overlay.bottom {
    top: auto;
    bottom: 4px;
  }
  .war-toolbar.overlay.left {
    right: auto;
    left: 4px;
  }
  .tool {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-width: var(--war-barchart-toolbar-size, 28px);
    min-height: var(--war-barchart-toolbar-size, 28px);
    font: inherit;
    color: inherit;
    background: none;
    border: 1px solid
      var(--war-barchart-toolbar-border, var(--war-color-border));
    border-radius: var(--war-barchart-toolbar-radius, 4px);
    cursor: pointer;
  }
  .flat .tool {
    border-color: transparent;
  }
  .tool[aria-pressed='true'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  .tool:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .tool[data-tip]:hover::after,
  .tool[data-tip]:focus-visible::after {
    content: attr(data-tip);
    position: absolute;
    z-index: 3;
    top: 100%;
    right: 0;
    white-space: nowrap;
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--war-color-on-surface);
    color: var(--war-color-surface);
    pointer-events: none;
    animation: war-tip 1ms var(--war-tip-delay, 400ms) both;
  }
  @keyframes war-tip {
    from {
      visibility: hidden;
    }
    to {
      visibility: visible;
    }
  }
  :host([data-toolbar='bottom']) {
    display: flex;
    flex-direction: column;
  }
  :host([data-toolbar='bottom']) .war-toolbar {
    order: 1;
  }
  @media print {
    .war-toolbar,
    .war-menu {
      display: none;
    }
  }
`;
