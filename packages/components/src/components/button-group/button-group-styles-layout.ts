import { css } from 'lit';

/** Layout styles for WarButtonGroup. */
export const BUTTON_GROUP_LAYOUT_STYLES = css`
      :host([data-war-theme='high-contrast']) [part='group'][data-select] ::slotted([data-war-group-selected]),
      :host([data-region-theme='high-contrast']) [part='group'][data-select] ::slotted([data-war-group-selected]) {
        background-image: repeating-linear-gradient(
          135deg,
          transparent 0 0.25rem,
          color-mix(in srgb, var(--war-group-text) 20%, transparent) 0.25rem 0.375rem
        );
        outline: var(--war-button-group-border-width, 2px) solid var(--war-color-focus-ring);
        outline-offset: -3px;
      }
      [part='indicator'][data-empty] {
        opacity: 0;
      }
      @media (prefers-reduced-motion: no-preference) {
        [part='indicator'] {
          transition:
            transform 200ms ease,
            inline-size 200ms ease,
            block-size 200ms ease;
        }
      }
      :host([motion='full']) [part='indicator'] {
        transition:
          transform 200ms ease,
          inline-size 200ms ease,
          block-size 200ms ease;
      }
      :host([motion='reduce']) *,
      :host([motion='reduce']) [part='indicator'] {
        transition: none !important;
        animation: none !important;
      }
      [part='reason'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
      }
      [part='reason'][hidden],
      [part='undo'][data-empty],
      [part='empty'][hidden] {
        display: none;
      }
      [part='tooltip'] {
        position: absolute;
        z-index: 3;
        inline-size: max-content;
        max-inline-size: min(20rem, 90vw);
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-radius-sm, var(--war-button-group-radius, var(--war-radius-md)));
        background: var(--war-button-group-tooltip-background, var(--war-color-on-surface, CanvasText));
        color: var(--war-button-group-tooltip-foreground, var(--war-color-surface, Canvas));
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
        pointer-events: auto;
        transform: translate(-50%, calc(-100% - var(--war-space-xs)));
      }
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='confirm'],
      [part='undo'],
      [part='empty'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-sm);
        margin-block-start: var(--war-space-xs);
        padding: var(--war-button-group-padding-block, var(--war-space-xs)) var(--war-button-group-padding-inline, var(--war-space-sm));
        border: var(--war-button-group-border-width, var(--war-border-width)) solid var(--war-button-group-border, var(--war-color-border));
        border-radius: var(--war-button-group-radius, var(--war-radius-md));
        background: var(--war-button-group-surface, var(--war-color-surface));
        color: var(--war-button-group-foreground, inherit);
        overflow-wrap: anywhere;
      }
      [part='empty'] {
        border-style: dashed;
        font-size: var(--war-font-size-sm);
      }
      [part='confirm'][data-mode='popover'] {
        position: absolute;
        z-index: 2;
        inset-inline-start: 0;
        box-shadow: var(--war-button-group-floating-shadow, var(--war-button-group-shadow, var(--war-elevation-md)));
      }
      .confirm-action {
        min-block-size: var(--war-button-group-control-size, var(--war-control-block-size));
        padding-inline: var(--war-button-group-padding-inline, var(--war-space-sm));
        border: var(--war-button-group-border-width, var(--war-border-width)) solid var(--war-button-group-border, var(--war-color-border));
        border-radius: var(--war-button-group-radius, var(--war-radius-md));
        background: var(--war-button-group-surface, var(--war-color-surface));
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      .confirm-action[data-primary] {
        border-color: var(--war-color-danger);
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
      }
      .trigger:disabled {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='feedback'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
      }
      [part='feedback'][data-empty] {
        display: none;
      }
      [part='text-alternative'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
      }
      [part='text-alternative'][data-sr-only],
      [part='live-region'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      :host(:state(disabled)),
      :host([data-state~='disabled']) {
        opacity: 0.85;
      }
      :host(:state(loading)) [part='group'],
      :host([data-state~='loading']) [part='group'] {
        cursor: progress;
      }
      :host(:state(hovered)) [part='group'],
      :host([data-state~='hovered']) [part='group'] {
        --war-button-group-hovered: 1;
      }
      :host(:state(selected)) [part='group'],
      :host([data-state~='selected']) [part='group'] {
        --war-button-group-selected: 1;
      }
      :host(:state(focused)) [part='group'],
      :host([data-state~='focused']) [part='group'] {
        --war-button-group-focused: 1;
      }
      :host(:state(empty)) [part='group'],
      :host([data-state~='empty']) [part='group'] {
        --war-button-group-empty: 1;
      }
      :host([data-palette-active]) [part='group'][data-select] ::slotted([data-war-group-selected]) {
        outline: var(--war-button-group-focus-ring-width, var(--war-focus-width)) solid var(--war-button-group-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: 1px;
      }
      @media (forced-colors: active) {
        [part='group'][data-select] ::slotted([data-war-group-selected]) {
          --war-button-background: Highlight;
          --war-button-foreground: HighlightText;
          --war-button-border: Highlight;
          outline: var(--war-border-width) solid Highlight;
        }
        [part='indicator'] {
          background: Highlight;
          border: var(--war-border-width) solid Highlight;
        }
        ::slotted([data-war-group-error]) {
          outline: var(--war-border-width) dashed CanvasText;
        }
        [part='confirm'],
        [part='undo'],
        [part='panel'],
        [part='tooltip'],
        [part='empty'] {
          border: var(--war-border-width) solid CanvasText;
          background: Canvas;
          color: CanvasText;
        }
        .trigger:disabled,
        .item[aria-disabled='true'] {
          color: GrayText;
          border-color: GrayText;
        }
        :focus-visible {
          outline: var(--war-focus-ring-width, 2px) solid Highlight;
          outline-offset: var(--war-focus-ring-offset, 2px);
        }
      }
      :host([forced-colors]) [part='group'][data-select] ::slotted([data-war-group-selected]) {
        --war-button-background: Highlight;
        --war-button-foreground: HighlightText;
        --war-button-border: Highlight;
        outline: var(--war-border-width) solid Highlight;
      }
      :host([forced-colors]) [part='indicator'] {
        background: Highlight;
        border: var(--war-border-width) solid Highlight;
      }
      :host([forced-colors]) ::slotted([data-war-group-error]) {
        outline: var(--war-border-width) dashed CanvasText;
      }
      :host([forced-colors]) [part='confirm'],
      :host([forced-colors]) [part='undo'],
      :host([forced-colors]) [part='panel'],
      :host([forced-colors]) [part='tooltip'],
      :host([forced-colors]) [part='empty'] {
        border: var(--war-border-width) solid CanvasText;
        background: Canvas;
        color: CanvasText;
      }
      :host([forced-colors]) [part='group'] ::slotted([data-war-group-separator]),
      :host([forced-colors]) [part='group'] .trigger[data-separator] {
        border-color: CanvasText;
      }
      :host([forced-colors]) [part='group'] .trigger {
        background: ButtonFace;
        color: ButtonText;
        border-color: ButtonText;
      }
      :host([forced-colors]) .trigger:disabled,
      :host([forced-colors]) .item[aria-disabled='true'] {
        color: GrayText;
        border-color: GrayText;
      }
      :host([forced-colors]) :focus-visible {
        outline: var(--war-focus-ring-width, 2px) solid Highlight;
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      @media print {
        :host([floating]),
        [part='group'],
        [part='panel'],
        [part='confirm'][data-mode='popover'] {
          box-shadow: none;
          break-inside: avoid;
        }
      }
      ::slotted([data-war-group-overflowed]) {
        display: none !important;
      }

`;
