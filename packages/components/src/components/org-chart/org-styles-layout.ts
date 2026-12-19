import { css } from 'lit';

/** Styles (layout) for WarOrgChart. */
export const ORG_LAYOUT_STYLES = css`
      .inline-edit {
        box-sizing: border-box;
        inline-size: 100%;
        block-size: 100%;
        font: inherit;
        padding: 0 0.25rem;
        color: var(--war-color-on-surface);
        background: var(--war-color-surface);
        border: 1px solid var(--war-color-primary);
        border-radius: 4px;
      }
      .node-action rect {
        fill: var(--war-color-surface);
        stroke: var(--war-color-primary);
        stroke-width: 1;
        cursor: pointer;
      }
      .node-action text {
        font-size: 9px;
        fill: var(--war-color-on-surface);
        pointer-events: none;
      }
      .node-action:focus-visible rect {
        stroke-width: 2.5;
      }
      .org-split {
        display: flex;
        gap: 1rem;
        align-items: flex-start;
      }
      .org-split > :first-child {
        flex: 1 1 auto;
        min-inline-size: 0;
      }
      .org-table {
        border-collapse: collapse;
        font-size: 0.8rem;
        color: var(--war-color-on-surface);
      }
      .org-table th,
      .org-table td {
        border: 1px solid var(--war-color-border);
        padding: 0.15rem 0.35rem;
        text-align: start;
      }
      .org-table tr[aria-selected='true'] {
        outline: 2px solid var(--war-color-primary);
      }
      .org-table input {
        font: inherit;
        inline-size: 100%;
        box-sizing: border-box;
        color: inherit;
        background: transparent;
        border: 0;
      }
      .vertical-label {
        writing-mode: vertical-rl;
      }
`;
