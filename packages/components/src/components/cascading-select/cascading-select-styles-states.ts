import { css } from 'lit';

/** Styles (states) for WarCascadingSelect. */
export const CASCADING_SELECT_STATES_STYLES = css`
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
`;
