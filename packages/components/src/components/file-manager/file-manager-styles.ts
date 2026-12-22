import { css } from 'lit';
import { fileManagerViewStyles } from './file-manager-styles-views.js';

const layout = css`
  :host {
    --fm-border: var(--war-color-border);
    --fm-muted: color-mix(
      in srgb,
      var(--war-color-on-surface) 72%,
      transparent
    );
    --fm-accent: var(--war-color-primary);
    --fm-hover: color-mix(in srgb, currentColor 6%, transparent);
    --fm-selected: var(
      --war-file-manager-selected,
      color-mix(in srgb, var(--fm-accent) 18%, transparent)
    );
    display: block;
    block-size: var(--war-file-manager-height, 28rem);
    container-type: inline-size;
    color: var(--war-color-on-surface);
  }
  :host([hidden]) {
    display: none;
  }
  .base {
    display: flex;
    flex-direction: column;
    block-size: 100%;
    min-block-size: 0;
    background: var(--war-color-surface);
    border: 1px solid var(--fm-border);
    border-radius: var(--war-radius-md, 0.5rem);
    overflow: hidden;
  }
  button,
  input {
    font: inherit;
    color: inherit;
  }
  button {
    cursor: pointer;
  }
  :focus-visible {
    outline: 2px solid var(--fm-accent);
    outline-offset: -2px;
  }
  .icon {
    inline-size: 1.125rem;
    block-size: 1.125rem;
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .icon-folder {
    color: var(--war-color-warning);
    fill: color-mix(in srgb, currentColor 25%, transparent);
  }
  .icon-more {
    stroke-width: 3;
  }
  :host(:dir(rtl)) .icon-chevron {
    transform: scaleX(-1);
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem;
    border-block-end: 1px solid var(--fm-border);
  }
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.125rem;
    flex: 1 1 auto;
  }
  .toolbar button,
  .small {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    min-block-size: 2rem;
    min-inline-size: 2rem;
    padding: 0.25rem 0.5rem;
    background: none;
    border: 1px solid transparent;
    border-radius: var(--war-radius-sm, 0.25rem);
  }
  .toolbar button:hover,
  .small:hover {
    background: var(--fm-hover);
  }
  .toolbar button[aria-disabled='true'] {
    opacity: 0.45;
    cursor: default;
  }
  .toolbar button[aria-pressed='true'] {
    background: var(--fm-selected);
  }
  .divider {
    inline-size: 1px;
    align-self: stretch;
    margin-inline: 0.25rem;
    background: var(--fm-border);
  }
  .spacer {
    flex: 1;
  }
  input[type='search'] {
    flex: 0 1 14rem;
    min-inline-size: 8rem;
    padding: 0.35rem 0.6rem;
    background: transparent;
    border: 1px solid var(--fm-border);
    border-radius: var(--war-radius-sm, 0.25rem);
  }
  .path ol {
    display: flex;
    align-items: center;
    list-style: none;
    margin: 0;
    padding: 0.25rem 0.5rem;
    overflow-x: auto;
    border-block-end: 1px solid var(--fm-border);
  }
  .path li {
    display: flex;
    align-items: center;
    flex: none;
  }
  .link {
    background: none;
    border: 0;
    padding: 0.25rem 0.4rem;
    border-radius: var(--war-radius-sm, 0.25rem);
    color: var(--fm-accent);
  }
  .link[aria-current] {
    color: inherit;
    font-weight: 600;
  }
  .body {
    position: relative;
    display: flex;
    flex: 1;
    min-block-size: 0;
  }
  .tree-pane {
    display: flex;
    flex: none;
    inline-size: var(--war-file-manager-tree-width, 14rem);
    max-inline-size: 45%;
    min-block-size: 0;
    border-inline-end: 1px solid var(--fm-border);
  }
  .details-pane {
    flex: none;
    inline-size: var(--war-file-manager-details-width, 15rem);
    max-inline-size: 45%;
    overflow: auto;
    border-inline-start: 1px solid var(--fm-border);
  }
  .toolbar .folders-toggle {
    display: none;
  }
  .content {
    flex: 1;
    min-inline-size: 0;
    overflow: auto;
  }
  .status {
    display: flex;
    gap: 1rem;
    padding: 0.25rem 0.75rem;
    font-size: 0.85em;
    color: var(--fm-muted);
    border-block-start: 1px solid var(--fm-border);
  }
  .notice {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    background: color-mix(in srgb, var(--war-color-danger) 12%, transparent);
  }
  .message {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    min-block-size: 100%;
    padding: 1rem;
    box-sizing: border-box;
    color: var(--fm-muted);
    text-align: center;
  }
  [part~='retry'] {
    padding: 0.3rem 0.9rem;
    background: transparent;
    border: 1px solid var(--fm-border);
    border-radius: var(--war-radius-sm, 0.25rem);
    color: var(--war-color-on-surface);
  }
  @container (max-width: 90rem) {
    .toolbar .item .text {
      display: none;
    }
  }
  @container (max-width: 40rem) {
    .tree-pane {
      display: none;
    }
    .tree-pane.open,
    .details-pane {
      position: absolute;
      inset-block: 0;
      z-index: 2;
      background: var(--war-color-surface);
      max-inline-size: 85%;
      box-shadow: 0 0 1rem var(--war-color-border);
    }
    .tree-pane.open {
      display: flex;
      inset-inline-start: 0;
    }
    .details-pane {
      inset-inline-end: 0;
    }
    .toolbar .folders-toggle {
      display: inline-flex;
    }
    .toolbar .text {
      display: none;
    }
    .toolbar button {
      padding-inline: 0.25rem;
    }
    .divider {
      margin-inline: 0;
    }
    input[type='search'] {
      flex: 1 1 100%;
    }
  }
`;

export const fileManagerStyles = [layout, fileManagerViewStyles];
