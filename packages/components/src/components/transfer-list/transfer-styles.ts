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
    .root[data-density='compact'] {
      --_row: 1.75rem;
    }
    .root[data-density='comfortable'] {
      --_row: 2.75rem;
    }
    .label {
      display: flex;
      align-items: center;
      gap: var(--war-space-sm);
    }
    .main {
      display: flex;
      flex-direction: column;
      min-inline-size: 0;
    }
    .root[data-overflow='ellipsis'] .text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .root[data-overflow='wrap'] .text {
      overflow-wrap: anywhere;
      white-space: normal;
    }
    .text.middle {
      display: flex;
      min-inline-size: 0;
    }
    .mid-start {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mid-end {
      white-space: nowrap;
    }
    .secondary {
      color: var(--_muted);
      font-size: 0.875em;
      display: -webkit-box;
      -webkit-line-clamp: var(--_lines, 1);
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .avatar,
    .icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: var(--_lead, 1.75rem);
      block-size: var(--_lead, 1.75rem);
      flex: none;
      overflow: hidden;
    }
    .avatar[data-shape='circle'] {
      border-radius: 50%;
    }
    .avatar img {
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
    }
    .badge-chip {
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      padding-inline: var(--war-space-xs);
      font-size: 0.75em;
    }
    .badge-chip[data-variant='danger'] {
      border-color: var(--war-color-danger);
    }
    .badge-chip[data-style='dot'] {
      inline-size: 0.5rem;
      block-size: 0.5rem;
      padding: 0;
      border-radius: 50%;
      background: var(--_accent);
    }
    .visually-hidden {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    .indent {
      inline-size: calc(
        var(--war-transfer-list-indent, 1rem) * var(--_depth, 0)
      );
      flex: none;
    }
    .expander {
      min-inline-size: 1.5rem;
      border: 0;
      background: none;
      color: inherit;
    }
    .expander-gap {
      inline-size: 1.5rem;
      flex: none;
    }
    .group-header,
    .column-headers {
      display: flex;
      align-items: center;
      gap: var(--war-space-sm);
      padding-inline: var(--war-space-sm);
      font-weight: 600;
      color: var(--_muted);
    }
    .item[role='row'],
    .column-headers {
      display: flex;
    }
    .cell,
    .column-header {
      flex: 1 1 0;
      min-inline-size: 0;
    }
    [data-align='end'] {
      text-align: end;
    }
    [data-align='center'] {
      text-align: center;
    }
    .tabs {
      display: flex;
      inline-size: 100%;
      gap: var(--war-space-xs);
    }
    .tab[aria-selected='true'] {
      background: var(--_accent);
      color: var(--_on-accent);
    }
    .footer {
      position: sticky;
      inset-block-end: 0;
      padding: var(--war-space-xs) var(--war-space-sm);
      border-block-start: 1px solid var(--_border);
      background: var(--_surface);
    }
    .skeleton {
      min-block-size: var(--_row);
      margin: var(--war-space-xs) var(--war-space-sm);
      border-radius: var(--_radius);
      background: var(--_border);
      animation: war-transfer-pulse 1.2s ease-in-out infinite;
    }
    @keyframes war-transfer-pulse {
      50% {
        opacity: 0.5;
      }
    }
    .status {
      padding: var(--war-space-xs) var(--war-space-sm);
      color: var(--_muted);
    }
    .spacer {
      padding: 0;
      margin: 0;
      list-style: none;
    }
    .error {
      color: var(--war-color-danger);
      font-size: var(--war-font-size-sm);
      grid-column: 1 / -1;
    }
    .history {
      display: flex;
      gap: var(--war-space-2);
      grid-column: 1 / -1;
    }
    .item:focus-visible,
    .button:focus-visible,
    .search-input:focus-visible {
      outline: var(--war-transfer-focus-ring-width, 3px) solid
        var(
          --war-transfer-focus-ring-color,
          var(--war-color-focus-ring, var(--_accent))
        );
      outline-offset: var(--war-transfer-focus-ring-offset, -3px);
    }
    :host(:not([focus-visible-only])) .item:focus,
    :host(:not([focus-visible-only])) .button:focus {
      outline: var(--war-transfer-focus-ring-width, 3px) solid
        var(
          --war-transfer-focus-ring-color,
          var(--war-color-focus-ring, var(--_accent))
        );
      outline-offset: var(--war-transfer-focus-ring-offset, -3px);
    }
    .item,
    .button {
      min-block-size: max(var(--_row), var(--war-transfer-target-size, 24px));
    }
    .button {
      min-inline-size: max(
        var(--_target),
        var(--war-transfer-target-size, 24px)
      );
    }
    .root[data-density='compact'] .item,
    .root[data-density='compact'] .button {
      min-block-size: var(--war-transfer-target-size, 24px);
    }
    @media (pointer: coarse) {
      .item,
      .button {
        min-block-size: max(44px, var(--war-transfer-target-size, 24px));
      }
    }
    .item-move {
      margin-inline-start: auto;
    }
    .item[data-moved] {
      transition: background-color var(--war-transfer-duration, 150ms);
      box-shadow: inset 0 0 0 2px var(--_accent);
    }
    :host([reduced-motion='always']) *,
    :host([reduced-motion='always']) *::before,
    :host([reduced-motion='always']) *::after {
      animation: none !important;
      transition: none !important;
    }
    .group-body,
    .group-body > ul {
      display: contents;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .summary {
      padding: var(--war-space-xs) var(--war-space-sm);
      font-size: 0.875em;
      color: var(--_muted);
    }
    .text[data-isolate] {
      unicode-bidi: isolate;
    }
    .pane {
      padding-inline-start: var(--war-transfer-padding-inline-start, 0);
      border-inline-start: var(
        --war-transfer-border-inline-start,
        1px solid var(--_border)
      );
      border-start-start-radius: var(
        --war-transfer-radius-start-start,
        var(--_radius)
      );
      min-inline-size: var(--war-transfer-min-panel-width, 0);
    }
    .button[data-mirror='true'] {
      scale: -1 1;
    }
    .root[data-label-overflow='wrap'] .button {
      white-space: normal;
    }
    .root[data-label-overflow='ellipsis'] .button {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .root[data-hyphenate='true'] .item,
    .root[data-hyphenate='true'] .button {
      hyphens: auto;
      overflow-wrap: anywhere;
    }
    .root[data-overflow='ellipsis'] .text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .root[data-drop-position='inline-start'] .item[data-drop] {
      box-shadow: none;
      border-inline-start: 3px solid var(--_accent);
    }
    .sr-only,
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
  css`
    @media (forced-colors: active) {
      .item[aria-selected='true'] {
        forced-color-adjust: none;
        border-inline-start: 6px solid ButtonText;
        text-decoration: underline;
      }
      .item:focus-visible,
      .button:focus-visible {
        outline-color: Highlight;
      }
      .button {
        border: 2px solid ButtonText;
      }
    }
    :host([prefers-contrast='more']) .item,
    :host([prefers-contrast='more']) .button,
    :host([prefers-contrast='more']) .pane {
      border-width: var(--war-transfer-hc-border-width, 2px);
      border-style: solid;
      border-color: var(--war-transfer-hc-border, var(--_text));
    }
    @media (prefers-contrast: more) {
      :host([prefers-contrast='auto']) .pane,
      :host([prefers-contrast='auto']) .button {
        border-width: var(--war-transfer-hc-border-width, 2px);
      }
    }
  `,
];
