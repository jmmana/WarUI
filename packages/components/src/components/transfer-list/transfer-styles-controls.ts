import { css } from 'lit';

/** CSS rules for controls of the transfer list. */
export const transferStylesControls = css`
    .button {
      min-inline-size: var(--_target);
      min-block-size: var(--_target);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      background: var(--_surface);
      color: var(--_text);
      cursor: pointer;
    }
    .button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .empty {
      padding: var(--war-space-md);
    }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: var(--war-space-xs);
      padding: var(--war-space-xs) var(--war-space-sm);
      border-block-end: 1px solid var(--_border);
    }
    .search {
      display: flex;
      flex: 1 1 100%;
      gap: var(--war-space-xs);
    }
    .search-input {
      flex: 1;
      min-inline-size: 0;
      min-block-size: var(--_target);
    }
    .chip {
      min-block-size: var(--_target);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      background: var(--_surface);
      color: var(--_text);
    }
    .chip[aria-pressed='true'] {
      background: var(--_accent);
      color: var(--_on-accent);
    }
    .highlight,
    mark {
      background: var(--_accent);
      color: var(--_on-accent);
    }
    .item[data-drop='before'] {
      box-shadow: inset 0 2px 0 var(--_accent);
    }
    .item[data-drop='after'] {
      box-shadow: inset 0 -2px 0 var(--_accent);
    }
    .item[data-drop][data-drop-style='highlight'] {
      box-shadow: none;
      outline: 2px solid var(--_accent);
    }
    .item[data-drop][data-drop-style='placeholder'] {
      box-shadow: none;
      border: 1px dashed var(--_accent);
    }
    .item[data-invalid] {
      box-shadow: none;
      outline: 2px solid var(--war-color-danger);
    }
    .item[data-dragging] {
      opacity: 0.5;
    }
    .item[aria-grabbed='true'] {
      outline: 2px solid var(--_accent);
    }
    .ghost {
      position: fixed;
      inset-block-start: var(--_gy);
      inset-inline-start: var(--_gx);
      pointer-events: none;
      padding: var(--war-space-xs) var(--war-space-sm);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      background: var(--_surface);
      color: var(--_text);
    }
    .badge {
      margin-inline-start: var(--war-space-xs);
      padding-inline: var(--war-space-xs);
      border-radius: var(--_radius);
      background: var(--_accent);
      color: var(--_on-accent);
    }
    .order-buttons {
      display: flex;
      gap: var(--war-space-xs);
      padding: var(--war-space-xs);
    }
    .root[data-density='compact'] {
      --_row: 1.75rem;
    }
    .root[data-density='comfortable'] {
      --_row: 2.75rem;
    }
    .label {
      display: flex;
      align-items: center;
      gap: var(--war-space-sm);
    }
    .main {
      display: flex;
      flex-direction: column;
      min-inline-size: 0;
    }
    .root[data-overflow='ellipsis'] .text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .root[data-overflow='wrap'] .text {
      overflow-wrap: anywhere;
      white-space: normal;
    }
    .text.middle {
      display: flex;
      min-inline-size: 0;
    }
    .mid-start {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mid-end {
      white-space: nowrap;
    }
    .secondary {
      color: var(--_muted);
      font-size: 0.875em;
      display: -webkit-box;
      -webkit-line-clamp: var(--_lines, 1);
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .avatar,
    .icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: var(--_lead, 1.75rem);
      block-size: var(--_lead, 1.75rem);
      flex: none;
      overflow: hidden;
    }
    .avatar[data-shape='circle'] {
      border-radius: 50%;
    }
    .avatar img {
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
    }
`;
