import { css } from 'lit';

/** States styles for WarCopyButton. */
export const COPY_BUTTON_STATES_STYLES = css`
      [part='tooltip'] {
        display: block;
        box-sizing: border-box;
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(
          --war-copy-button-tooltip-radius,
          var(--war-radius-md)
        );
        background: var(
          --war-copy-button-tooltip-background,
          var(--war-color-on-surface, var(--_war-cb-on-surface))
        );
        color: var(
          --war-copy-button-tooltip-foreground,
          var(--war-color-surface, var(--_war-cb-surface))
        );
        box-shadow: var(
          --war-copy-button-tooltip-shadow,
          var(--war-elevation-sm, none)
        );
        font-size: var(--war-font-size-sm);
        font-weight: normal;
        overflow-wrap: anywhere;
        text-align: start;
      }
      [part='preview'] {
        display: block;
        font-family: var(
          --war-copy-button-preview-font-family,
          var(--war-font-mono, monospace)
        );
        color: var(--war-copy-button-preview-color, currentColor);
        font-variant-numeric: var(--war-copy-button-numeric, tabular-nums);
        opacity: 0.85;
      }
      [part='header'] {
        display: block;
        margin-block-end: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
        font-weight: var(--war-font-weight-semibold);
      }
      [part='header'][hidden],
      [part='empty'][hidden] {
        display: none;
      }
      [part='empty'] {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      [part='reason'] {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      [part='reason'][hidden],
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='description'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface-variant, inherit);
      }
      [part='manual'] {
        display: block;
        box-sizing: border-box;
        inline-size: min(20rem, 80vw);
        margin-block-start: var(--war-space-xs);
        font: inherit;
        color: initial;
      }
      [part='countdown'] {
        display: inline-block;
        margin-inline-start: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
        font-variant-numeric: tabular-nums;
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
      }
      [part='confirm'] {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs);
        padding: var(--war-space-sm);
        border: var(--war-border-width) solid
          var(--war-color-border, var(--war-color-on-surface));
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
        text-align: start;
      }
      [part='confirm-actions'] {
        display: flex;
        justify-content: flex-end;
        gap: var(--war-space-xs);
      }
      [part='confirm-cancel'],
      [part='confirm-accept'] {
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid
          var(--war-color-border, currentColor);
        border-radius: var(--war-radius-sm, var(--war-radius-md));
        font: inherit;
        cursor: pointer;
      }
      [part='confirm-cancel'] {
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
      }
      [part='confirm-accept'] {
        background: var(--war-color-primary);
        border-color: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      [part='list'] {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      [part='item'] {
        display: grid;
        grid-template-columns: minmax(0, auto) minmax(0, 1fr) auto;
        align-items: center;
        gap: var(--war-space-sm);
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid
          var(--war-color-border, var(--war-color-surface-variant));
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
      }
      [part='item-label'] {
        font-weight: var(--war-font-weight-semibold);
      }
      [part='item-value'] {
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-family: var(--war-font-mono, monospace);
        font-size: var(--war-font-size-sm);
      }
      [part='item-button'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-space-xs);
        min-block-size: var(--war-control-block-size);
        padding-inline: var(--war-space-sm);
        border: var(--war-border-width) solid
          var(--war-copy-button-border, var(--war-copy-button-stroke));
        border-radius: var(--war-copy-button-radius, var(--war-radius-md));
        background: var(
          --war-copy-button-background,
          var(--war-copy-button-fill)
        );
        color: var(--war-copy-button-foreground, var(--war-copy-button-text));
        font: inherit;
        cursor: pointer;
      }
      [part='item-button'][aria-disabled='true'] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='list-empty'] {
        padding: var(--war-space-sm);
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        font-size: var(--war-font-size-sm);
      }
      .visually-hidden {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      :host([data-animate='off']) [part='icon'],
      :host([data-animate='off']) [part='icon'] path,
      :host([data-animate='off']) [part='spinner'] {
        animation: none !important;
      }
      :host([data-compact]) [part='hint'] {
        display: none;
      }
      [part='summary'],
      [part='state-message'],
      [part='placeholder'] {
        display: block;
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface-muted, currentColor);
        margin-block-start: var(--war-space-2xs, 0.125rem);
      }
      :host([invalid]) [part='base'] {
        border-color: var(
          --war-color-error,
          var(--war-color-danger, currentColor)
        );
      }
      [part='diagnostics'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid
          var(--war-color-border, currentColor);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-family: var(--war-font-mono, monospace);
        font-size: var(--war-font-size-xs, 0.75rem);
      }
`;
