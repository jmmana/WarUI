import { css } from 'lit';

/** CSS rules for layout of the transfer list. */
export const transferStylesLayout = css`
    :host {
      --_surface: var(
        --war-transfer-surface,
        var(--war-transfer-list-surface, var(--war-color-surface, Canvas))
      );
      --_text: var(
        --war-transfer-text,
        var(--war-transfer-list-text, var(--war-color-on-surface, CanvasText))
      );
      --_muted: var(
        --war-transfer-muted,
        var(
          --war-transfer-list-muted,
          var(--war-color-on-surface-muted, GrayText)
        )
      );
      --_border: var(
        --war-transfer-border,
        var(--war-transfer-list-border, var(--war-color-border, ButtonBorder))
      );
      --_accent: var(
        --war-transfer-accent,
        var(--war-transfer-list-accent, var(--war-color-primary, Highlight))
      );
      --_on-accent: var(
        --war-transfer-on-accent,
        var(
          --war-transfer-list-on-accent,
          var(--war-color-on-primary, HighlightText)
        )
      );
      --_radius: var(
        --war-transfer-radius,
        var(--war-transfer-list-radius, var(--war-radius-md, 0.375rem))
      );
      --_row: var(
        --war-transfer-list-row-height,
        var(--war-transfer-size-item-height, 2.25rem)
      );
      --_target: var(
        --war-transfer-list-target-size,
        var(--war-transfer-size-button, 2.25rem)
      );
      --_pane-width: var(
        --war-transfer-pane-width,
        var(--war-transfer-list-pane-width, 14rem)
      );
      --_pane-height: var(
        --war-transfer-pane-height,
        var(--war-transfer-list-pane-height, 16rem)
      );
      --_pad-inline: var(
        --war-transfer-padding-inline,
        var(--war-transfer-density-padding, var(--war-space-sm, 0.5rem))
      );
      --_pad-block: var(--war-transfer-padding-block, 0);
      --_gap: var(--war-transfer-density-gap, var(--war-space-md, 1rem));
      display: block;
      font-size: var(
        --war-transfer-list-font-size,
        var(--war-transfer-size-font, var(--war-transfer-font-size, 1rem))
      );
    }
    :host([hidden]) {
      display: none;
    }
    .root {
      display: flex;
      gap: var(--_gap);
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
      padding-inline: var(--_pad-inline);
      padding-block: var(--_pad-block);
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
`;
