import { css } from 'lit';

/** Core styles for WarButtonGroup. */
export const BUTTON_GROUP_CORE_STYLES = css`
      :host {
        display: inline-block;
        max-inline-size: 100%;
        --war-group-fill: var(--war-color-primary);
        --war-group-text: var(--war-color-on-primary);
        --war-group-stroke: var(--war-color-primary);
        color: var(--war-button-group-foreground, var(--war-color-on-surface));
        font-family: var(--war-button-group-font-family, var(--war-font-family));
        font-size: var(--war-button-group-font-size, var(--war-font-size-md));
        line-height: var(--war-button-group-line-height, var(--war-line-height-normal));
        font-variant-numeric: var(--war-button-group-numeric, tabular-nums);
      }
      :host([pointer-disabled]) [part='group'] {
        pointer-events: none;
      }
      :host([touch-targets]) {
        --war-control-block-size: 2.75rem;
      }
      :host([touch-targets]) [part='group']:not([data-attached]) {
        gap: max(var(--war-space-sm), var(--war-button-group-gap, var(--war-group-gap)));
      }
      :host([touch-targets]) .item {
        min-block-size: 2.75rem;
        display: flex;
        align-items: center;
      }
      @media (pointer: coarse) {
        :host {
          --war-control-block-size: 2.75rem;
        }
        [part='group']:not([data-attached]) {
          gap: max(var(--war-space-sm), var(--war-button-group-gap, var(--war-group-gap)));
        }
      }
      :host([hidden]) {
        display: none;
      }
      :host([size='sm']) {
        --war-button-group-font-size: var(--war-font-size-sm);
      }
      :host([size='md']) {
        --war-button-group-font-size: var(--war-font-size-md);
      }
      :host([size='lg']) {
        --war-button-group-font-size: var(--war-font-size-lg);
      }
      :host([data-density='compact']) {
        --war-control-block-size: 1.75rem;
        --war-control-padding-inline: var(--war-space-sm);
        --war-button-group-padding-inline: var(--war-space-sm);
        --war-button-group-padding-block: var(--war-space-2xs, 0.125rem);
      }
      :host([data-density='comfortable']) {
        --war-control-block-size: 2.25rem;
        --war-control-padding-inline: var(--war-space-md);
        --war-button-group-padding-inline: var(--war-space-md);
        --war-button-group-padding-block: var(--war-space-xs);
      }
      :host([data-density='spacious']) {
        --war-control-block-size: 2.75rem;
        --war-control-padding-inline: var(--war-space-lg);
        --war-button-group-padding-inline: var(--war-space-lg);
        --war-button-group-padding-block: var(--war-space-sm);
      }
      @media (pointer: coarse) {
        :host([data-density='compact']) .trigger,
        :host([data-density='compact']) .confirm-action {
          min-block-size: max(2.75rem, var(--war-control-block-size));
          min-inline-size: max(2.75rem, var(--war-control-block-size));
        }
      }
      :host([data-war-theme='high-contrast']),
      :host([data-region-theme='high-contrast']) {
        --war-border-width: 2px;
        --war-focus-width: 4px;
        --war-focus-ring-width: 4px;
        --war-button-group-border-width: 2px;
        --war-button-group-focus-ring-width: 4px;
      }
      :host([block]),
      :host([responsive='wrap']),
      :host([responsive='stack']),
      :host([overflow='menu']) {
        display: block;
      }
      .wrap {
        position: relative;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='header'][hidden] {
        display: none;
      }
      [part='label'] {
        display: block;
        margin-block-end: var(--war-space-xs);
        color: var(--war-button-group-foreground, inherit);
        font-weight: var(--war-button-group-font-weight, var(--war-font-weight-semibold));
        overflow-wrap: anywhere;
      }
      [part='label'][data-hidden] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='caption'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        color: var(--war-button-group-foreground, inherit);
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
      }
      [part='group'] {
        display: flex;
        flex-direction: row;
        align-items: center;
        inline-size: fit-content;
        max-inline-size: 100%;
        border-radius: var(--war-button-group-radius, var(--war-radius-md));
        background: var(--war-button-group-background, transparent);
        box-shadow: var(--war-button-group-shadow, var(--war-elevation-none));
        font-variant-numeric: var(--war-button-group-numeric, tabular-nums);
      }
      [part='group'][data-gap='none'] {
        --war-group-gap: 0;
      }
      [part='group'][data-gap='xs'] {
        --war-group-gap: var(--war-space-xs);
      }
      [part='group'][data-gap='sm'] {
        --war-group-gap: var(--war-space-sm);
      }
      [part='group'][data-gap='md'] {
        --war-group-gap: var(--war-space-md);
      }
      [part='group'][data-gap='lg'] {
        --war-group-gap: var(--war-space-lg);
      }
      [part='group']:not([data-attached]) ::slotted(war-button) {
        --war-button-radius: var(--war-button-group-radius, var(--war-radius-md));
      }
      :host([block]) [part='group'],
      :host([responsive]) [part='group'],
      :host([overflow='menu']) [part='group'] {
        inline-size: 100%;
      }
      [part='group'][data-axis='y'] {
        flex-direction: column;
        align-items: stretch;
        inline-size: fit-content;
      }
      :host([block]) [part='group'][data-axis='y'] {
        inline-size: 100%;
      }
      [part='group'][data-wrap] {
        flex-wrap: wrap;
      }
      [part='group'][data-equal]:not([data-axis='y']):not([data-wrap]) {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
      }
      [part='group']:not([data-attached]) {
        gap: var(--war-button-group-gap, var(--war-group-gap));
      }
      [part='group'][data-block]:not([data-axis='y']) ::slotted(war-button) {
        flex: 1 1 auto;
        min-inline-size: 0;
      }
      [part='group'][data-label-overflow='wrap'] ::slotted(war-button) {
        --war-button-label-min-size: 0;
        --war-button-label-white-space: normal;
        min-inline-size: 0;
        overflow-wrap: anywhere;
      }
      ::slotted(war-button[data-war-group-badge-corner]) {
        position: relative;
      }
      ::slotted(war-button[repeat]) {
        touch-action: manipulation;
        user-select: none;
      }
      ::slotted([data-war-group-error]) {
        --war-button-border: var(--war-color-danger);
      }
      [part='group'][data-truncate] ::slotted(war-button) {
        --war-button-label-min-size: 0;
        --war-button-label-overflow: hidden;
        --war-button-label-text-overflow: ellipsis;
        --war-button-label-white-space: nowrap;
        min-inline-size: 0;
      }
      /* Selection: filled selected buttons, surface unselected ones. */
      [part='group'][data-select]:not([data-indicator='none']) ::slotted(war-button[data-war-group-pressed]:not([data-war-group-selected]):not([data-war-group-mixed])) {
        --war-button-background: var(--war-color-surface);
        --war-button-foreground: var(--war-group-stroke);
      }
      [part='group'][data-select]:not([data-indicator='none']) ::slotted([data-war-group-mixed]) {
        --war-button-background: var(--war-color-primary-container);
        --war-button-foreground: var(--war-color-on-primary-container);
      }
      :host([toolbar]) [part='group'] {
        gap: var(--war-button-group-gap, var(--war-space-xs));
      }
      :host([data-toolbar-state='collapsed']) [part='group'] ::slotted(war-button[data-war-group-toolbar-hidden]) {
        display: none !important;
      }
      [part='group'][data-select]:not([data-indicator='none']) ::slotted([data-war-group-selected]) {
        --war-button-background: var(--war-button-group-selected-background, var(--war-group-fill));
        --war-button-foreground: var(--war-button-group-selected-foreground, var(--war-group-text));
      }
      [part='group'][data-slider] {
        position: relative;
        isolation: isolate;
      }
      [part='group'][data-slider] ::slotted([data-war-group-selected]) {
        --war-button-background: transparent;
        --war-button-foreground: var(--war-button-group-selected-foreground, var(--war-group-text));
        --war-button-border: transparent;
      }
      [part='indicator'] {
        position: absolute;
        z-index: -1;
        left: 0;
        top: 0;
        inline-size: var(--war-indicator-w, 0);
        block-size: var(--war-indicator-h, 0);
        transform: translate(var(--war-indicator-x, 0), var(--war-indicator-y, 0));
        border-radius: var(--war-button-group-radius, var(--war-radius-md));
        background: var(--war-button-group-selected-background, var(--war-group-fill));
      }
      :host([data-war-theme='high-contrast']) [part='indicator'],
      :host([data-region-theme='high-contrast']) [part='indicator'] {
        border: var(--war-button-group-border-width, 2px) solid var(--war-color-border);
      }
`;
