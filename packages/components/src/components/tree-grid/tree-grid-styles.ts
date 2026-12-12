import { css } from 'lit';
import { forcedColors, reducedMotion } from '../../base/styles.js';

export const treeGridStyles = [
  css`
    :host {
      --_surface: var(--war-tree-surface, var(--war-color-surface, Canvas));
      --_text: var(--war-tree-text, var(--war-color-on-surface, CanvasText));
      --_muted: var(
        --war-tree-muted,
        var(--war-color-on-surface-muted, GrayText)
      );
      --_border: var(--war-tree-border, var(--war-color-border, ButtonBorder));
      --_accent: var(--war-tree-accent, var(--war-color-primary, Highlight));
      --_row-h: var(--war-tree-row-height, 2rem);
      --_indent-size: var(--war-tree-indent, 1rem);
      --_toggle: var(--war-tree-toggle-size, 1.5rem);
      display: block;
      color: var(--_text);
      font-size: var(--war-tree-font-size, 0.9rem);
    }
    :host([hidden]) {
      display: none;
    }
    .scroller {
      overflow: auto;
      max-block-size: var(--war-tree-height, 24rem);
      border: 1px solid var(--_border);
      background: var(--_surface);
    }
    .grid {
      display: block;
      min-inline-size: max-content;
    }
    .head,
    .row {
      display: flex;
      align-items: center;
      min-block-size: var(--_row-h);
    }
    .head {
      position: sticky;
      inset-block-start: 0;
      z-index: 2;
      background: var(--_surface);
      border-block-end: 1px solid var(--_border);
      font-weight: 600;
    }
    .cell,
    .hcell {
      flex: 1 1 8rem;
      min-inline-size: 0;
      padding-inline: 0.5rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .row:focus-visible,
    .row[data-focused] {
      outline: 2px solid var(--_accent);
      outline-offset: -2px;
    }
    .row[aria-selected='true'] {
      background: color-mix(in srgb, var(--_accent) 14%, transparent);
    }
    .row[aria-busy='true'] {
      cursor: progress;
    }
    .tree-cell {
      display: flex;
      align-items: center;
      padding-inline-start: calc(
        var(--_level, 0) * var(--_indent, var(--_indent-size))
      );
    }
    .toggle {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      inline-size: var(--_toggle);
      block-size: var(--_toggle);
      min-inline-size: var(--_toggle);
      cursor: pointer;
      user-select: none;
    }
    .toggle.spacer {
      cursor: default;
    }
    .chev {
      inline-size: 0.45rem;
      block-size: 0.45rem;
      border-inline-end: 2px solid currentcolor;
      border-block-end: 2px solid currentcolor;
      transform: rotate(-45deg);
      transition: transform 0.15s ease;
    }
    :host(:dir(rtl)) .chev {
      transform: rotate(135deg);
    }
    .row[aria-expanded='true'] .chev {
      transform: rotate(45deg);
    }
    .label {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .filler .label {
      color: var(--_muted);
      font-style: italic;
    }
    .notice {
      color: var(--_muted);
      padding-inline: 0.5rem;
    }
    .empty {
      padding: 1rem;
      color: var(--_muted);
    }
    .spin {
      inline-size: 0.8rem;
      block-size: 0.8rem;
      border: 2px solid var(--_border);
      border-block-start-color: var(--_accent);
      border-radius: 50%;
      animation: war-tree-spin 0.8s linear infinite;
    }
    @keyframes war-tree-spin {
      to {
        transform: rotate(360deg);
      }
    }
    .sr-only {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  `,
  reducedMotion,
  forcedColors,
];
