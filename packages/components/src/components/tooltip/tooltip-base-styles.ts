import { css } from 'lit';

/** Core styles for WarTooltip. */
export const TOOLTIP_CORE_STYLES = css`
      :host {
        display: inline;
      }
      [part='trigger'] {
        display: contents;
      }
      [part='trigger'][data-ellipsis] {
        display: inline-block;
        max-inline-size: 100%;
        min-inline-size: 0;
        vertical-align: bottom;
      }
      [data-ellipsis] ::slotted(*) {
        display: block;
        max-inline-size: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [data-ellipsis='multiple'] ::slotted(*) {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: var(--_tip-ellipsis-lines);
        white-space: normal;
      }
      [part='field-help'] {
        margin-inline-start: 0.25em;
        border: 1px solid currentColor;
        border-radius: 50%;
        color: inherit;
        background: transparent;
        font: inherit;
        cursor: pointer;
      }
      [data-tooltip-feedback] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='debug'] {
        display: block;
        font: inherit;
      }
      @media print {
        [part='field-help'],
        [data-tooltip-feedback] {
          position: absolute;
          inline-size: 1px;
          block-size: 1px;
          overflow: hidden;
          clip-path: inset(50%);
          white-space: nowrap;
        }
        [part='debug'] {
          display: none;
        }
        [data-ellipsis] ::slotted(*) {
          display: block;
          white-space: normal;
          overflow: visible;
        }
      }
      [part='trigger'][data-disabled] {
        display: inline-block;
      }
      [part='trigger'][data-disabled] ::slotted([disabled]),
      [part='trigger'][data-disabled] ::slotted([aria-disabled='true']) {
        pointer-events: none;
      }
      [data-header] {
        display: flex;
        align-items: baseline;
        gap: var(--war-space-xs, 0.25rem);
        font-weight: 600;
      }
      [data-image] {
        display: block;
        max-inline-size: 100%;
        block-size: auto;
      }
      [data-content][data-clamped] {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: var(--war-tooltip-max-lines, 4);
        overflow: hidden;
      }
      [data-content][data-scrollable] {
        overflow: auto;
      }
      [data-state],
      [data-error] {
        display: block;
      }
      [data-actions] {
        display: flex;
        gap: var(--war-space-xs, 0.25rem);
      }
      [data-header][hidden],
      [data-state][hidden],
      [data-error][hidden],
      [data-image][hidden] {
        display: none;
      }
      [part='print-hints'] {
        display: none;
      }
      [part='announcer'],
      [part='text-alternative'][data-mode='assistive'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='text-alternative'][hidden] {
        display: none;
      }
      [part='text-alternative'][data-mode='visible'] {
        display: block;
        font-size: var(--war-font-size-sm, 0.875rem);
      }
      [part~='tooltip']:focus-visible,
      [data-more]:focus-visible,
      [part='field-help']:focus-visible,
      ::slotted(:focus-visible) {
        outline: 2px solid
          var(--war-tooltip-focus-color, var(--war-color-primary, Highlight));
        outline-offset: 2px;
      }
      :host(:not([touch-targets='compact'])) [data-more],
      :host(:not([touch-targets='compact'])) [part='field-help'],
      :host(:not([touch-targets='compact'])) [data-actions] ::slotted(*) {
        min-inline-size: var(--war-tooltip-touch-target, 2.75rem);
        min-block-size: var(--war-tooltip-touch-target, 2.75rem);
      }
      :host([motion='reduce']) *,
      :host([motion='reduce']) *::before {
        animation: none !important;
        transition: none !important;
      }
      @media (forced-colors: active) {
        [part~='tooltip']:focus-visible,
        [data-more]:focus-visible,
        [part='field-help']:focus-visible,
        ::slotted(:focus-visible) {
          outline: 2px solid Highlight;
        }
        [data-disabled] {
          color: GrayText;
          border-color: GrayText;
        }
      }
      @media print {
        [part='print-hints'][data-print='static'] {
          display: block;
        }
      }
`;
