import { css } from 'lit';

/** Core styles for WarMultiSelect. */
export const MULTI_SELECT_CORE_STYLES = css`
      :host {
        display: inline-block;
        position: relative;
        min-inline-size: 16rem;
      }
      :host([hidden]) {
        display: none;
      }
      :host [part='base'] {
        background: var(--war-multiselect-control-bg, var(--war-color-surface));
        border-color: var(
          --war-multiselect-control-border,
          var(--war-color-border)
        );
      }
      :host [part='listbox'] {
        background: var(--war-multiselect-panel-bg, var(--war-color-surface));
        border-color: var(
          --war-multiselect-panel-border,
          var(--war-color-border)
        );
        border-radius: var(
          --war-multiselect-panel-radius,
          var(--war-radius-md)
        );
      }
      :host [part~='option'][data-selected] {
        background: var(
          --war-multiselect-option-selected-bg,
          var(--war-color-surface-variant)
        );
      }
      :host([size='sm']) [part='base'] {
        min-block-size: 1.5rem;
        font-size: var(--war-font-size-sm);
      }
      :host([size='lg']) [part='base'] {
        min-block-size: 2.75rem;
        font-size: var(--war-font-size-lg, 1.125rem);
      }
      :host([unstyled]) [part]:not([part='spacer']):not([part='window']) {
        all: revert;
      }
      [part='chip-label'][data-truncate] {
        display: inline-block;
        max-inline-size: var(--war-ms-tag-max, none);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      :host([unstyled]) {
        display: inline-block;
      }
      :host([containment='layout']) [part='base'] {
        contain: layout;
      }
      :host([containment='strict']) [part='base'] {
        contain: strict;
      }
      :host([data-safe-area]) [part='listbox'] {
        padding-block-end: env(safe-area-inset-bottom, 0px);
        padding-block-start: env(safe-area-inset-top, 0px);
      }
      [part='native'] {
        inline-size: 100%;
        min-block-size: 2.75rem;
      }
      :host([full-width]) {
        display: block;
        inline-size: 100%;
      }
      :host([variant='filled']) [part='base'] {
        background: var(--war-color-surface-variant);
        border-color: transparent;
      }
      :host([variant='borderless']) [part='base'] {
        background: transparent;
        border-color: transparent;
      }
      :host([data-focused]) [part='base'] {
        outline: var(--war-focus-ring-width, 2px)
          var(--war-focus-ring-style, solid)
          var(
            --war-ms-focus-ring,
            var(--war-focus-ring-color, var(--war-color-focus-ring))
          );
        outline-offset: var(--war-focus-ring-offset, 1px);
      }
      :host([data-state='invalid']) [part='base'] {
        border-color: var(
          --war-ms-invalid-color,
          var(--war-ms-error-color, var(--war-multiselect-control-border-invalid, var(--war-color-danger)))
        );
      }
      /* A sign beside the colour, for those who do not see the red border. */
      :host([data-state='invalid']) [part='base']::after {
        content: '!' / '';
        align-self: center;
        font-weight: bold;
        color: var(--war-ms-error-color, var(--war-color-danger));
      }
      @media (forced-colors: active) {
        :host([data-state='invalid']) [part='base'] {
          border: 2px solid CanvasText;
        }
      }
      :host([disabled]) {
        opacity: var(--war-ms-disabled-opacity, 0.6);
      }
      [part='helper'],
      [part='prefix'],
      [part='suffix'] {
        font-size: var(--war-font-size-sm);
        opacity: 0.8;
      }
      [part='label'][data-placement='floating'] {
        position: absolute;
        inset-block-start: 0;
        inset-inline-start: var(--war-space-sm);
        transform: translateY(-50%);
        font-size: var(--war-font-size-sm);
      }
      [part='key-help'] {
        inline-size: 100%;
        padding: var(--war-space-sm);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        font-size: var(--war-font-size-sm);
      }
      [part='key-help'] dl {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: var(--war-space-xs);
        margin: 0;
      }
      [part='key-help'] dd {
        margin: 0;
        font-family: monospace;
      }
      [part='listbox'] {
        overscroll-behavior: contain;
      }
      :host([reduced-motion='always']) *,
      :host([reduced-motion='always']) *::before,
      :host([reduced-motion='always']) *::after {
        animation: none !important;
        transition: none !important;
        scroll-behavior: auto !important;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([reduced-motion='never'])) * {
          animation: none !important;
          transition: none !important;
          scroll-behavior: auto !important;
        }
      }
      [part='chip-label'] {
        overflow-wrap: anywhere;
      }
      [part='base'] {
        min-block-size: 2rem;
      }
      [part='option']:focus-visible,
      [part='overflow']:focus-visible,
      [part='chip-remove']:focus-visible,
      [part='bulk']:focus-visible,
      [part='chevron']:focus-visible {
        outline: 2px solid var(--war-color-focus-ring);
        outline-offset: 2px;
      }
      [part~='chip'][data-unresolved] {
        border-style: dashed;
        opacity: 0.8;
      }
      [part~='chip'][data-invalid] {
        outline: 2px solid var(--war-color-danger, currentColor);
      }
      [part='tag-menu'] {
        display: flex;
        flex-direction: column;
        inline-size: 100%;
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
      }
      [part='tag-menu-item'] {
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        padding: var(--war-space-xs) var(--war-space-sm);
        text-align: start;
        cursor: pointer;
      }
      :host([touch-targets]) [part='option'],
      :host([touch-targets]) [part='chevron'],
      :host([touch-targets]) [part='group-toggle'] {
        min-block-size: var(--war-touch-target, 2.75rem);
        min-inline-size: var(--war-touch-target, 2.75rem);
      }
      :host([touch-targets]) [part='chip-remove'],
      :host([touch-targets]) [part='clear'] {
        position: relative;
      }
      :host([touch-targets]) [part='chip-remove']::after,
      :host([touch-targets]) [part='clear']::after {
        content: '';
        position: absolute;
        inset-block: calc(var(--war-touch-target, 2.75rem) / -2);
        inset-inline: calc(var(--war-touch-target, 2.75rem) / -2);
      }
      :host([sticky-group-headers]) [part='group-label'] {
        position: sticky;
        inset-block-start: 0;
        z-index: 1;
        background: inherit;
      }
      [part='group-label'][data-active] {
        outline: 2px solid var(--war-color-focus-ring);
        outline-offset: -2px;
      }
      [part~='chip']:focus-visible {
        outline: 2px solid var(--war-color-focus-ring);
        outline-offset: 1px;
      }
      [part='base'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs);
        min-block-size: var(--war-control-block-size);
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
      }
      :host([disabled]) [part='base'] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
      }
      [part~='chip'] {
        --_bg: var(--war-color-secondary);
        --_fg: var(--war-color-on-secondary);
        --_soft: var(--war-color-surface-variant);
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs);
        padding-inline: var(--war-space-xs);
        border: var(--war-border-width) solid var(--_bg);
        border-radius: var(--war-radius-md);
        background: var(--_bg);
        color: var(--_fg);
        max-inline-size: 100%;
      }
`;
