import { css } from 'lit';

/** States styles for WarMultiSelect. */
export const MULTI_SELECT_STATES_STYLES = css`
      [part='group-label'] {
        position: sticky;
        inset-block-start: 0;
        background: var(--war-color-surface);
        display: flex;
        align-items: center;
        gap: var(--war-space-xs);
      }
      [part='group-badge'] {
        margin-inline-start: auto;
        font-weight: normal;
      }
      [part='chip-remove'] {
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      [part='input'] {
        flex: 1;
        min-inline-size: 6rem;
        border: 0;
        outline: none;
        background: transparent;
        color: inherit;
        font: inherit;
      }
      [part='listbox'] {
        position: absolute;
        inset-inline: 0;
        z-index: 10;
        margin-block-start: var(--war-space-xs);
        max-block-size: var(--war-multi-select-max-height, 16rem);
        overflow-y: auto;
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        box-shadow: var(--war-elevation-md);
      }
      [part='listbox'][hidden] {
        display: none;
      }
      [part='spacer'] {
        inline-size: 100%;
      }
      [part~='option'] {
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        cursor: pointer;
      }
      [part~='option-active'] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      [part~='option'][aria-selected='true'] {
        font-weight: var(--war-font-weight-semibold);
      }
      [part~='option'][aria-disabled='true'] {
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='description'] {
        display: block;
        font-size: var(--war-font-size-sm);
        opacity: 0.8;
      }
      [part='match'] {
        background: transparent;
        color: inherit;
        font-weight: var(--war-font-weight-semibold);
        text-decoration: underline;
      }
      [part='group-label'] {
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        font-size: var(--war-font-size-sm);
        font-weight: var(--war-font-weight-semibold);
        opacity: 0.8;
      }
      [part='empty'] {
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        font-style: italic;
      }
      [part='status'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
`;
