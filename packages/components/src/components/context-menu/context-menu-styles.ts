import { css, type CSSResultGroup } from 'lit';
import { WarDropdown } from '../dropdown/war-dropdown.js';

/** Styles of the context menu: the dropdown styles plus the panel animation. */
export const contextMenuStyles: CSSResultGroup = [
  WarDropdown.styles,
  css`
    :host {
      --war-dropdown-background: var(
        --war-context-bg,
        var(--war-color-surface)
      );
      --war-dropdown-border-color: var(
        --war-context-border,
        var(--war-color-border)
      );
      --war-popover-shadow: var(
        --war-context-shadow,
        0 0.25rem 1rem color-mix(in srgb, CanvasText 18%, transparent)
      );
      --war-dropdown-min-width: var(--war-context-min-width, 12rem);
      --war-popover-max-width: var(--war-context-max-width, 22rem);
      --war-popover-z-index: var(--war-context-z-index, 1000);
      --war-dropdown-item-height: var(--war-context-item-min-height, 2rem);
      --war-dropdown-highlight: var(
        --war-context-accent,
        var(--war-color-surface-subtle)
      );
      --_duration: var(--war-context-transition-duration, 100ms);
    }
    [part~='item'][data-active] {
      color: var(--war-context-accent-foreground, inherit);
    }
    [part~='item']:focus-visible {
      outline-color: var(
        --war-context-focus-ring-color,
        var(--war-color-focus-ring)
      );
      outline-offset: var(--war-context-focus-ring-offset, -2px);
    }
    [data-item-tone='danger'] {
      color: var(--war-context-destructive-color, var(--war-color-danger));
    }
    [aria-checked='true'] {
      background: var(--war-context-selected-bg, transparent);
    }
    [role='separator'] {
      border-block-start-color: var(
        --war-context-divider-color,
        var(--war-color-border)
      );
    }
    [part='group-label'] {
      color: var(
        --war-context-group-label-color,
        var(--war-color-on-surface-muted)
      );
    }
    :host([stagger]) li {
      animation: war-context-in 150ms both;
    }
    @keyframes war-context-in {
      from {
        opacity: 0;
        transform: translateY(0.25rem);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host([stagger]) li {
        animation: none;
      }
    }
    @media print {
      :host(:not([print-mode='default'])) [part='panel'] {
        display: none !important;
      }
    }
  `,
];
