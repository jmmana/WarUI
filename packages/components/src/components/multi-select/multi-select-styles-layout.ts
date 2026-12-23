import { css } from 'lit';

/** Layout styles for WarMultiSelect. */
export const MULTI_SELECT_LAYOUT_STYLES = css`
      :host([tag-color='primary']) [part~='chip'],
      [part~='chip'][data-color='primary'] {
        --_bg: var(--war-color-primary);
        --_fg: var(--war-color-on-primary);
        --_soft: var(--war-color-primary-container);
      }
      :host([tag-color='success']) [part~='chip'],
      [part~='chip'][data-color='success'] {
        --_bg: var(--war-color-success);
        --_fg: var(--war-color-on-success);
        --_soft: var(--war-color-success-container);
      }
      :host([tag-color='warning']) [part~='chip'],
      [part~='chip'][data-color='warning'] {
        --_bg: var(--war-color-warning);
        --_fg: var(--war-color-on-warning);
        --_soft: var(--war-color-warning-container);
      }
      :host([tag-color='danger']) [part~='chip'],
      [part~='chip'][data-color='danger'] {
        --_bg: var(--war-color-danger);
        --_fg: var(--war-color-on-danger);
        --_soft: var(--war-color-danger-container);
      }
      :host([tag-color='info']) [part~='chip'],
      [part~='chip'][data-color='info'] {
        --_bg: var(--war-color-info);
        --_fg: var(--war-color-on-info);
        --_soft: var(--war-color-info-container);
      }
      :host([tag-variant='outlined']) [part~='chip'] {
        background: transparent;
        color: var(--war-color-on-surface);
        border-color: var(--_bg);
      }
      :host([tag-variant='soft']) [part~='chip'] {
        background: var(--_soft);
        color: var(--war-color-on-surface);
        border-color: var(--_soft);
      }
      :host([tag-size='sm']) [part~='chip'] {
        font-size: var(--war-font-size-sm);
      }
      :host([tag-size='lg']) [part~='chip'] {
        font-size: var(--war-font-size-lg, 1.125rem);
        padding-block: var(--war-space-xs);
      }
      :host([tag-shape='pill']) [part~='chip'] {
        border-radius: 999px;
        padding-inline: var(--war-space-sm);
      }
      :host([tag-shape='square']) [part~='chip'] {
        border-radius: 0;
      }
      :host([panel-animation]) [part='listbox'] {
        animation: war-ms-open var(--war-ms-panel-duration, 150ms) ease-out;
      }
      @keyframes war-ms-open {
        from {
          opacity: 0;
          transform: scale(0.98);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([panel-animation]) [part='listbox'] {
          animation: none;
        }
      }
      :host([position-strategy='fixed']) [part='listbox'] {
        position: fixed;
      }
      [part='listbox'] {
        z-index: var(--war-ms-panel-z, auto);
      }
      :host([width-mode='content']) [part='listbox'] {
        inline-size: max-content;
        min-inline-size: var(--war-ms-panel-min-width, 0);
        max-inline-size: var(--war-ms-panel-max-width, none);
      }
      :host([width-mode='fixed']) [part='listbox'] {
        inline-size: var(--war-ms-panel-width, 20rem);
      }
      :host([panel-variant='fullscreen']) [part='listbox'] {
        position: fixed;
        inset: 0;
        max-block-size: none;
        block-size: 100dvh;
      }
      :host([panel-variant='sheet']) [part='listbox'] {
        position: fixed;
        inset-inline: 0;
        inset-block-end: 0;
        max-block-size: 60dvh;
      }
      :host([density='compact']) [part~='option'] {
        padding-block: var(--war-ms-option-padding-block, 0.125rem);
      }
      [part~='option'] {
        display: flex;
        align-items: center;
        gap: var(--war-ms-option-gap, var(--war-space-xs));
        padding-inline: var(
          --war-ms-option-padding-inline,
          var(--war-control-padding-inline)
        );
      }
      [part~='option'][data-selected] {
        font-weight: var(--war-ms-option-selected-weight, 600);
      }
      :host([text-overflow='truncate']) [part='option-label'] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-inline-size: 0;
      }
      :host([text-overflow='wrap']) [part='option-label'] {
        white-space: normal;
        overflow-wrap: anywhere;
      }
      [part='option-meta'] {
        margin-inline-start: auto;
        font-size: 0.8em;
      }
      [part='description'] {
        color: var(--war-ms-description-color, inherit);
        opacity: 0.8;
      }
      [part~='indicator-checkbox'] {
        inline-size: 1em;
        block-size: 1em;
        border: 1px solid currentcolor;
        flex: none;
      }
      [part~='option'][data-selected] [part~='indicator-checkbox'] {
        background: currentcolor;
      }
      [part~='avatar'] {
        inline-size: 1.5em;
        block-size: 1.5em;
        border-radius: 50%;
        flex: none;
        display: inline-grid;
        place-items: center;
        font-size: 0.7em;
        border: 1px solid currentcolor;
      }
      [part='divider'] {
        border-block-start: var(--war-ms-divider-width, 1px) solid currentcolor;
        opacity: 0.3;
        margin-block: var(--war-space-xs);
      }
      [part='divider-label'] {
        font-size: 0.75em;
      }
      @media (forced-colors: active) {
        [part~='option-active'] {
          outline: 2px solid;
        }
        [part~='option'][data-selected] {
          text-decoration: underline;
        }
        [part='divider'] {
          opacity: 1;
        }
      }
      [part='chip-spinner'] {
        inline-size: 0.8em;
        block-size: 0.8em;
        border: 2px solid currentcolor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: war-ms-spin 0.8s linear infinite;
      }
      @media (prefers-reduced-motion: reduce) {
        [part='chip-spinner'] {
          animation: none;
        }
      }
      @keyframes war-ms-spin {
        to {
          transform: rotate(360deg);
        }
      }
      [part='chip-badge'] {
        font-size: 0.75em;
        opacity: 0.8;
        text-transform: uppercase;
      }
      [part~='chip-failed'] {
        border: 1px dashed currentcolor;
      }
      [part='chip-retry'],
      [part='chip-dismiss'],
      [part='create-row'] {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
      }
      [part='create-row'] {
        display: block;
        inline-size: 100%;
        text-align: start;
        padding: var(--war-space-xs) var(--war-control-padding-inline);
      }
      [part='entry-error'] {
        font-size: 0.8em;
      }
      [part~='chip-locked'] {
        opacity: 0.85;
      }
      [part~='chip'][draggable='true'] {
        cursor: grab;
      }
      [part~='chip'][data-dragging] {
        opacity: 0.4;
      }
      [part~='chip'][data-drop] {
        outline: 2px solid var(--war-color-focus-ring);
      }
      [part='chip-label'] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-inline-size: var(--war-multi-select-tag-max-width, none);
      }
      :host([tag-overflow='scroll']) [part='base'] {
        flex-wrap: nowrap;
        overflow-x: auto;
      }
      :host([tag-overflow='scroll']) [part~='chip'] {
        flex: none;
      }
      [part='overflow'],
      [part='clear'],
      [part='group-toggle'] {
        border: 0;
        background: transparent;
        color: var(--war-color-primary);
        font: inherit;
        cursor: pointer;
      }
`;
