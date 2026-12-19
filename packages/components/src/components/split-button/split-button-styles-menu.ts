import { css } from 'lit';

/** Label, chevron, spinner, badge, menu item, status region, and forced-colors styles. */
export const splitButtonMenuStyles = css`
  [part='text'] {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [part='chevron'] {
    display: inline-flex;
    transition: transform var(--war-split-transition-duration, 120ms);
  }
  [part~='trigger'][data-rotate][aria-expanded='true'] [part='chevron'] {
    transform: rotate(180deg);
  }
  [part='spinner'] {
    flex: none;
    inline-size: var(--war-split-spinner-size, 1em);
    block-size: var(--war-split-spinner-size, 1em);
    box-sizing: border-box;
    border: 2px solid var(--war-split-spinner-color, currentColor);
    border-inline-end-color: transparent;
    border-radius: 50%;
    animation: war-split-spin 0.8s linear infinite;
  }
  @keyframes war-split-spin {
    to {
      transform: rotate(360deg);
    }
  }
  [part~='base'] [part='badge'],
  [part='panel'] [part~='item'] [part='badge'] {
    display: inline-block;
    min-inline-size: 1.25em;
    padding-inline: 0.375em;
    border-radius: var(--war-radius-full);
    font-size: var(--war-font-size-xs);
    text-align: center;
    background: var(--war-color-surface-subtle);
    color: var(--war-color-on-surface);
  }
  [part='panel'] [part~='item'][data-selected] {
    background: var(
      --war-split-selected-bg,
      var(--war-color-primary-container)
    );
    color: var(
      --war-split-selected-color,
      var(--war-color-on-primary-container)
    );
  }
  [part='panel'] [part~='item'][data-selected] * {
    color: inherit;
  }
  [part='panel'] [part~='item'] {
    min-block-size: var(--war-split-menu-item-min-height, 2rem);
  }
  :host([submenu-placement='start']) [part='submenu'] {
    inset-inline: auto 100%;
  }
  [part='panel'] [part~='item'] {
    padding-inline: var(--war-split-menu-item-padding, var(--war-space-sm));
  }
  :host([density='compact']) [part='panel'] [part~='item'] {
    min-block-size: var(--war-split-menu-item-min-height, 1.5rem);
  }
  [part='panel'] [part~='item'][data-item-tone='danger'] {
    color: var(--war-split-destructive-color, var(--war-color-danger));
  }
  [part='panel'] [part~='item'][data-item-tone='danger']:hover {
    background: var(
      --war-split-destructive-bg-hover,
      var(--war-color-danger-container)
    );
  }
  [part='status'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media print {
    :host([print-mode='hide']) {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [part='spinner'] {
      animation: none;
    }
    [part='chevron'] {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    [part~='base'] button {
      border-color: ButtonText;
    }
    [part='divider'] {
      background: ButtonText;
    }
    [part~='base'] button:disabled {
      color: GrayText;
      border-color: GrayText;
    }
  }
`;
