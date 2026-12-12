import { css } from 'lit';
import { forcedColors, reducedMotion } from '../../base/styles.js';

export const cascadingStyles = [
  css`
    :host {
      --_surface: var(--war-cascading-surface, var(--war-color-surface));
      --_text: var(--war-cascading-text, var(--war-color-on-surface));
      --_muted: var(--war-cascading-muted, var(--war-color-on-surface-muted));
      --_border: var(--war-cascading-border, var(--war-color-border));
      --_accent: var(--war-cascading-accent, var(--war-color-primary));
      --_on-accent: var(--war-cascading-on-accent, var(--war-color-on-primary));
      --_danger: var(--war-cascading-danger, var(--war-color-danger));
      --_radius: var(--war-cascading-radius, var(--war-radius-md));
      --_target: var(--war-cascading-target-size, 2.25rem);
      --_row: var(--war-cascading-row-height, 2.25rem);
      --_col-width: var(--war-cascading-column-width, 12rem);
      --_pad: var(--war-cascading-padding, var(--war-space-sm));
      display: inline-block;
      position: relative;
      min-width: 12rem;
      font-size: var(--war-cascading-font-size, 1rem);
      font-weight: var(--war-cascading-font-weight, 400);
      font-family: var(--war-cascading-font-family, inherit);
    }
    :host([theme-transition]) .field,
    :host([theme-transition]) .popup {
      transition:
        background-color 0.2s,
        color 0.2s,
        border-color 0.2s;
    }
    :host([block]) {
      display: block;
    }
    :host([hidden]) {
      display: none;
    }
    :host([theme='dark']) {
      color-scheme: dark;
    }
    :host([theme='light']) {
      color-scheme: light;
    }
    :host([density='compact']) {
      --_row: var(--war-cascading-row-height, 1.75rem);
      --_target: 1.75rem;
    }
    :host([density='comfortable']) {
      --_row: var(--war-cascading-row-height, 2.75rem);
      --_target: 2.75rem;
    }
    :host([size='sm']) {
      --_target: 1.75rem;
      font-size: 0.875rem;
    }
    :host([size='lg']) {
      --_target: 2.75rem;
      font-size: 1.125rem;
    }
    .field {
      display: flex;
      align-items: center;
      gap: var(--war-space-xs);
      min-height: var(--_target);
      padding: 0 var(--_pad);
      background: var(--_surface);
      color: var(--_text);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      cursor: pointer;
    }
    :host([variant='filled']) .field {
      background: color-mix(in srgb, var(--_text) 6%, var(--_surface));
    }
    :host([variant='borderless']) .field {
      border-color: transparent;
    }
    :host([variant='underlined']) .field {
      border-radius: 0;
      border-width: 0 0 1px;
    }
    .field:focus-visible {
      outline: var(--war-focus-width) solid var(--war-color-focus-ring);
      outline-offset: var(--war-cascading-focus-offset, 2px);
    }
    :host([status='error']) .field {
      border-color: var(--_danger);
    }
    :host([status='warning']) .field {
      border-color: var(--war-color-warning);
    }
    :host([disabled]) .field,
    :host([readonly]) .field {
      cursor: default;
    }
    :host([disabled]) .field {
      opacity: 0.55;
    }
    .value {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    :host([wrap]) .value {
      white-space: normal;
    }
    .value.clamp {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      white-space: normal;
    }
    .placeholder {
      color: var(--_muted);
    }
    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: var(--war-space-xs);
      flex: 1;
      min-width: 0;
    }
    .tag {
      display: inline-flex;
      align-items: center;
      gap: var(--war-space-xs);
      padding: 0 var(--war-space-xs);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      background: color-mix(in srgb, var(--_accent) 12%, var(--_surface));
    }
    .tag button,
    .clear,
    .back {
      border: 0;
      background: transparent;
      color: inherit;
      cursor: pointer;
      min-width: 1.5rem;
      min-height: 1.5rem;
      font: inherit;
    }
    .arrow {
      color: var(--_muted);
      transition: transform var(--war-cascading-motion, 0.15s);
    }
    :host([open]) .arrow {
      transform: rotate(180deg);
    }
    .status {
      color: var(--_muted);
      font-size: 0.85em;
    }
    :host([status='error']) .status {
      color: var(--_danger);
    }
    .popup {
      position: absolute;
      z-index: var(--war-cascading-z-index, 1000);
      inset-inline-start: 0;
      top: calc(100% + var(--_offset, 4px));
      display: flex;
      flex-direction: column;
      background: var(--_surface);
      color: var(--_text);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      box-shadow: var(--war-elevation-md);
      max-width: 90vw;
    }
    .popup[data-vertical='top'] {
      top: auto;
      bottom: calc(100% + var(--_offset, 4px));
    }
    .popup[data-align='end'] {
      inset-inline-start: auto;
      inset-inline-end: 0;
    }
    :host([inline]) .popup {
      position: static;
      box-shadow: none;
    }
    .popup[hidden] {
      display: none;
    }
    .columns {
      display: flex;
      overflow-x: auto;
    }
    .column {
      list-style: none;
      margin: 0;
      padding: var(--war-space-xs) 0;
      min-width: var(--_col-width);
      max-height: var(--_max-height, 16rem);
      overflow-y: auto;
      border-inline-end: 1px solid
        var(--war-cascading-column-border, var(--_border));
      background: var(--war-cascading-column-surface, transparent);
    }
    .column:last-child {
      border-inline-end: 0;
    }
    .option {
      display: flex;
      align-items: center;
      gap: var(--war-space-xs);
      min-height: var(--_row);
      padding: 0 var(--_pad);
      cursor: pointer;
    }
    .option .label {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    :host([label-wrap]) .option .label {
      white-space: normal;
    }
    .option .desc,
    .option .badge {
      color: var(--_muted);
      font-size: 0.85em;
    }
    .option[aria-selected='true'],
    .option[data-path='true'] {
      background: var(
        --war-cascading-option-selected,
        color-mix(in srgb, var(--_accent) 12%, var(--_surface))
      );
    }
    .option[data-active='true'] {
      background: var(
        --war-cascading-option-active,
        color-mix(in srgb, var(--_accent) 22%, var(--_surface))
      );
    }
    .option[aria-disabled='true'] {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .option[data-selected='true'] {
      font-weight: var(--war-font-weight-semibold);
    }
    .heading {
      padding: 0 var(--_pad);
      color: var(--_muted);
      font-size: 0.8em;
      text-transform: uppercase;
    }
    .separator {
      border-top: 1px solid var(--_border);
      margin: var(--war-space-xs) 0;
    }
    .expand {
      color: var(--_muted);
    }
    :host([dir='rtl']) .expand,
    :host([mirror-arrows]) .expand {
      transform: scaleX(-1);
    }
    mark {
      background: color-mix(in srgb, var(--_accent) 30%, transparent);
      color: inherit;
    }
    .search {
      margin: var(--war-space-xs);
      min-height: var(--_target);
      padding: 0 var(--_pad);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      background: var(--_surface);
      color: var(--_text);
      font: inherit;
    }
    .header {
      display: flex;
      gap: var(--war-space-xs);
      padding: var(--war-space-xs) var(--_pad);
      border-bottom: 1px solid var(--_border);
      flex-wrap: wrap;
    }
    .message {
      padding: var(--_pad);
      color: var(--_muted);
    }
    .message.error {
      color: var(--_danger);
    }
    .results {
      list-style: none;
      margin: 0;
      padding: var(--war-space-xs) 0;
      max-height: var(--_max-height, 16rem);
      overflow-y: auto;
      min-width: var(--_col-width);
    }
    .accordion,
    .accordion ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .accordion ul .option {
      padding-inline-start: calc(var(--_pad) * 2);
    }
    :host([display='menu']) .column:not(:first-child) {
      box-shadow: var(--war-elevation-sm);
    }
    .live {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    :host([theme='high-contrast']) .option[data-active='true'] {
      outline: 2px solid currentcolor;
      outline-offset: -2px;
    }
    :host([contrast-mode='forced']) .option[data-active='true'] {
      outline: 2px solid CanvasText;
      outline-offset: -2px;
    }
    :host([motion='reduce']) * {
      transition: none !important;
      animation: none !important;
    }
    @media (forced-colors: active) {
      .option[data-active='true'] {
        outline: 2px solid Highlight;
        outline-offset: -2px;
      }
      .option[aria-selected='true'] {
        forced-color-adjust: none;
        background: Highlight;
        color: HighlightText;
      }
    }
  `,
  reducedMotion,
  forcedColors,
];
