import { css } from 'lit';
import { forcedColors, reducedMotion } from '../../base/styles.js';

export const transferListStyles = [
  css`
    :host {
      --_surface: var(--war-transfer-list-surface, var(--war-color-surface));
      --_text: var(--war-transfer-list-text, var(--war-color-on-surface));
      --_muted: var(
        --war-transfer-list-muted,
        var(--war-color-on-surface-muted)
      );
      --_border: var(--war-transfer-list-border, var(--war-color-border));
      --_accent: var(--war-transfer-list-accent, var(--war-color-primary));
      --_on-accent: var(
        --war-transfer-list-on-accent,
        var(--war-color-on-primary)
      );
      --_radius: var(--war-transfer-list-radius, var(--war-radius-md));
      --_row: var(--war-transfer-list-row-height, 2.25rem);
      --_target: var(--war-transfer-list-target-size, 2.25rem);
      --_pane-width: var(--war-transfer-list-pane-width, 14rem);
      --_pane-height: var(--war-transfer-list-pane-height, 16rem);
      display: block;
      font-size: var(--war-transfer-list-font-size, 1rem);
    }
    :host([hidden]) {
      display: none;
    }
    .root {
      display: flex;
      gap: var(--war-space-md);
      align-items: stretch;
    }
    .root[data-orientation='vertical'] {
      flex-direction: column;
    }
    .root[data-button-position='top'],
    .root[data-button-position='bottom'] {
      flex-wrap: wrap;
    }
    .pane {
      display: flex;
      flex-direction: column;
      inline-size: var(--_pane-width);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      background: var(--_surface);
      color: var(--_text);
      min-inline-size: 0;
    }
    .header {
      display: flex;
      align-items: center;
      gap: var(--war-space-sm);
      padding: var(--war-space-sm);
      border-block-end: 1px solid var(--_border);
    }
    .title {
      flex: 1;
      font-weight: 600;
    }
    .count,
    .capacity,
    .hint,
    .description,
    .empty {
      color: var(--_muted);
      font-size: 0.875em;
    }
    .hint {
      padding: var(--war-space-xs) var(--war-space-sm);
    }
    .list {
      list-style: none;
      margin: 0;
      padding: 0;
      overflow: auto;
      block-size: var(--_pane-height);
    }
    .item {
      display: flex;
      align-items: center;
      gap: var(--war-space-sm);
      min-block-size: var(--_row);
      padding-inline: var(--war-space-sm);
      cursor: pointer;
    }
    .item[aria-selected='true'] {
      background: var(--_accent);
      color: var(--_on-accent);
    }
    .item[aria-disabled='true'] {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .item[data-locked] .label::after {
      content: ' \\1F512';
    }
    .item[data-missing] {
      font-style: italic;
    }
    .label {
      flex: 1;
      min-inline-size: 0;
      overflow-wrap: anywhere;
    }
    .buttons {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: var(--war-space-sm);
    }
    .root[data-orientation='vertical'] .buttons,
    .buttons[data-position='top'],
    .buttons[data-position='bottom'] {
      flex-direction: row;
      justify-content: center;
    }
    .button {
      min-inline-size: var(--_target);
      min-block-size: var(--_target);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      background: var(--_surface);
      color: var(--_text);
      cursor: pointer;
    }
    .button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .empty {
      padding: var(--war-space-md);
    }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: var(--war-space-xs);
      padding: var(--war-space-xs) var(--war-space-sm);
      border-block-end: 1px solid var(--_border);
    }
    .search {
      display: flex;
      flex: 1 1 100%;
      gap: var(--war-space-xs);
    }
    .search-input {
      flex: 1;
      min-inline-size: 0;
      min-block-size: var(--_target);
    }
    .chip {
      min-block-size: var(--_target);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      background: var(--_surface);
      color: var(--_text);
    }
    .chip[aria-pressed='true'] {
      background: var(--_accent);
      color: var(--_on-accent);
    }
    .highlight,
    mark {
      background: var(--_accent);
      color: var(--_on-accent);
    }
    .item[data-drop='before'] {
      box-shadow: inset 0 2px 0 var(--_accent);
    }
    .item[data-drop='after'] {
      box-shadow: inset 0 -2px 0 var(--_accent);
    }
    .item[data-drop][data-drop-style='highlight'] {
      box-shadow: none;
      outline: 2px solid var(--_accent);
    }
    .item[data-drop][data-drop-style='placeholder'] {
      box-shadow: none;
      border: 1px dashed var(--_accent);
    }
    .item[data-invalid] {
      box-shadow: none;
      outline: 2px solid var(--war-color-danger);
    }
    .item[data-dragging] {
      opacity: 0.5;
    }
    .item[aria-grabbed='true'] {
      outline: 2px solid var(--_accent);
    }
    .ghost {
      position: fixed;
      inset-block-start: var(--_gy);
      inset-inline-start: var(--_gx);
      pointer-events: none;
      padding: var(--war-space-xs) var(--war-space-sm);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      background: var(--_surface);
      color: var(--_text);
    }
    .badge {
      margin-inline-start: var(--war-space-xs);
      padding-inline: var(--war-space-xs);
      border-radius: var(--_radius);
      background: var(--_accent);
      color: var(--_on-accent);
    }
    .order-buttons {
      display: flex;
      gap: var(--war-space-xs);
      padding: var(--war-space-xs);
    }
    .live {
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
