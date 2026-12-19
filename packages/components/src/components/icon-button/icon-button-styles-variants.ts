import { css } from 'lit';

/** Styles (variants) for WarIconButton. */
export const ICON_BUTTON_VARIANTS_STYLES = css`
      :host([anchor]) {
        position: absolute;
        z-index: 1;
        --_edge: var(--war-icon-button-offset, var(--war-space-sm));
      }
      :host([anchor='top-end']) {
        inset-block-start: max(var(--_edge), env(safe-area-inset-top, 0px));
        inset-inline-end: max(var(--_edge), env(safe-area-inset-right, 0px));
      }
      :host([anchor='top-start']) {
        inset-block-start: max(var(--_edge), env(safe-area-inset-top, 0px));
        inset-inline-start: max(var(--_edge), env(safe-area-inset-left, 0px));
      }
      :host([anchor='bottom-end']) {
        inset-block-end: max(var(--_edge), env(safe-area-inset-bottom, 0px));
        inset-inline-end: max(var(--_edge), env(safe-area-inset-right, 0px));
      }
      :host([anchor='bottom-start']) {
        inset-block-end: max(var(--_edge), env(safe-area-inset-bottom, 0px));
        inset-inline-start: max(var(--_edge), env(safe-area-inset-left, 0px));
      }
      :host([adornment]) {
        position: absolute;
        inset-inline-end: var(--war-space-xs);
        inset-block-start: 50%;
        translate: 0 -50%;
      }
      :host([data-responsive-hidden]) {
        display: none;
      }
      :host([data-responsive-size='md']) {
        --_icon: 1.5rem;
      }
      :host([data-responsive-size='xs']) {
        --_icon: 1rem;
      }
      :host([data-responsive-size='sm']) {
        --_icon: 1.25rem;
      }
      :host([data-responsive-size='lg']) {
        --_icon: 1.75rem;
      }
      :host([data-responsive-size='xl']) {
        --_icon: 2rem;
      }
      [part='base'][data-state] [part='icon'] {
        visibility: hidden;
      }
      [part='state'] {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        font-weight: 700;
      }
      [part='state'][data-kind='loading']::before {
        content: '';
        inline-size: 1em;
        block-size: 1em;
        border: 2px solid currentColor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: war-ib-spin 0.8s linear infinite;
      }
      @keyframes war-ib-spin {
        to {
          transform: rotate(360deg);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='state'][data-kind='loading']::before {
          animation: none;
        }
      }
      [part='caret']::after {
        content: '';
        display: inline-block;
        margin-inline-start: 0.2em;
        border: 0.3em solid transparent;
        border-block-start-color: currentColor;
        translate: 0 0.15em;
      }
      [part='menu'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-start: 0;
        z-index: 10;
        min-inline-size: 100%;
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        border: var(--war-border-width) solid
          var(--war-color-outline, currentColor);
        border-radius: var(--war-radius-md);
        box-shadow: var(--war-shadow-md, none);
      }
      [part='menu'][hidden] {
        display: none;
      }
      .sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='base']:focus-visible {
        outline: var(--war-focus-ring-width, 2px) solid
          var(--war-color-focus-ring, currentColor);
        outline-offset: 2px;
      }
      [part='tip'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-start: 50%;
        translate: -50% 0.25rem;
        z-index: 20;
        inline-size: max-content;
        max-inline-size: 16rem;
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        border: var(--war-border-width) solid
          var(--war-color-outline, currentColor);
        font-size: var(--war-font-size-sm);
      }
      [part='tip'][hidden] {
        display: none;
      }
      [part='text-alt']:not(.sr) {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      :host([motion='reduce']) *,
      :host([motion='reduce']) *::before {
        animation: none !important;
        transition: none !important;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) *,
        :host(:not([motion='full'])) *::before {
          animation: none !important;
          transition: none !important;
        }
      }
      :host([touch-target]) [part='base'] {
        min-inline-size: 2.75rem;
        min-block-size: 2.75rem;
      }
      @media (pointer: coarse) {
        [part='base'] {
          min-inline-size: 2.75rem;
          min-block-size: 2.75rem;
        }
      }
      [part='label'] {
        overflow-wrap: anywhere;
      }
      @media (forced-colors: active) {
        [part='base'] {
          border: 2px solid ButtonText;
          color: ButtonText;
          forced-color-adjust: none;
        }
        [part='base'][aria-pressed='true'] {
          background: Highlight;
          color: HighlightText;
          border-style: double;
          border-width: 4px;
        }
        [part='base']:focus-visible {
          outline: 3px solid Highlight;
          outline-offset: 3px;
        }
        [part='base'][aria-disabled='true'] {
          color: GrayText;
          border-style: dashed;
        }
        [part='tip'] {
          border: 1px solid CanvasText;
        }
      }
      [part='base'][data-label='start'] {
        flex-direction: row-reverse;
      }
      [part='base'][data-label='top'] {
        flex-direction: column-reverse;
      }
      [part='base'][data-label='bottom'] {
        flex-direction: column;
      }
      [part='base'][data-label] {
        padding-inline: var(--war-space-md);
      }
      [part='base'][aria-disabled='true'] {
        background: var(--war-color-disabled);
        border-color: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='icon'],
      [part='icon'] > .glyph,
      .image {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--_size);
        block-size: var(--_size);
        flex: none;
        line-height: 1;
        color: var(--war-icon-button-icon-color, currentColor);
      }
      [part='base']:hover [part='icon'] {
        color: var(
          --war-icon-button-icon-color-hover,
          var(--war-icon-button-icon-color, currentColor)
        );
      }
      [part='base']:active [part='icon'] {
        color: var(
          --war-icon-button-icon-color-active,
          var(--war-icon-button-icon-color, currentColor)
        );
      }
      [part='base'][aria-disabled='true'] [part='icon'] {
        color: var(--war-icon-button-icon-color-disabled, currentColor);
      }
      [part='icon'] {
        contain: paint;
      }
      [part='icon'] svg {
        inline-size: 100%;
        block-size: 100%;
        overflow: hidden;
        fill: currentColor;
      }
      ::slotted(svg),
      ::slotted(img) {
        inline-size: 100%;
        block-size: 100%;
        overflow: visible;
        fill: currentColor;
      }
`;
