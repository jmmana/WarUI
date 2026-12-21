import { css } from 'lit';

/** CSS rules for items of the transfer list. */
export const transferStylesItems = css`
    .badge-chip {
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      padding-inline: var(--war-space-xs);
      font-size: 0.75em;
    }
    .badge-chip[data-variant='danger'] {
      border-color: var(--war-color-danger);
    }
    .badge-chip[data-style='dot'] {
      inline-size: 0.5rem;
      block-size: 0.5rem;
      padding: 0;
      border-radius: 50%;
      background: var(--_accent);
    }
    .visually-hidden {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    .indent {
      inline-size: calc(
        var(--war-transfer-list-indent, 1rem) * var(--_depth, 0)
      );
      flex: none;
    }
    .expander {
      min-inline-size: 1.5rem;
      border: 0;
      background: none;
      color: inherit;
    }
    .expander-gap {
      inline-size: 1.5rem;
      flex: none;
    }
    .group-header,
    .column-headers {
      display: flex;
      align-items: center;
      gap: var(--war-space-sm);
      padding-inline: var(--war-space-sm);
      font-weight: 600;
      color: var(--_muted);
    }
    .item[role='row'],
    .column-headers {
      display: flex;
    }
    .cell,
    .column-header {
      flex: 1 1 0;
      min-inline-size: 0;
    }
    [data-align='end'] {
      text-align: end;
    }
    [data-align='center'] {
      text-align: center;
    }
    .tabs {
      display: flex;
      inline-size: 100%;
      gap: var(--war-space-xs);
    }
    .tab[aria-selected='true'] {
      background: var(--_accent);
      color: var(--_on-accent);
    }
    .footer {
      position: sticky;
      inset-block-end: 0;
      padding: var(--war-space-xs) var(--war-space-sm);
      border-block-start: 1px solid var(--_border);
      background: var(--_surface);
    }
    .skeleton {
      min-block-size: var(--_row);
      margin: var(--war-space-xs) var(--war-space-sm);
      border-radius: var(--_radius);
      background: var(--_border);
      animation: war-transfer-pulse 1.2s ease-in-out infinite;
    }
    @keyframes war-transfer-pulse {
      50% {
        opacity: 0.5;
      }
    }
    .status {
      padding: var(--war-space-xs) var(--war-space-sm);
      color: var(--_muted);
    }
    .spacer {
      padding: 0;
      margin: 0;
      list-style: none;
    }
    .error {
      color: var(--war-color-danger);
      font-size: var(--war-font-size-sm);
      grid-column: 1 / -1;
    }
    .history {
      display: flex;
      gap: var(--war-space-2);
      grid-column: 1 / -1;
    }
    .item:focus-visible,
    .button:focus-visible,
    .search-input:focus-visible {
      outline: var(--war-transfer-focus-ring-width, 3px) solid
        var(
          --war-transfer-focus-ring-color,
          var(--war-color-focus-ring, var(--_accent))
        );
      outline-offset: var(--war-transfer-focus-ring-offset, -3px);
    }
    :host(:not([focus-visible-only])) .item:focus,
    :host(:not([focus-visible-only])) .button:focus {
      outline: var(--war-transfer-focus-ring-width, 3px) solid
        var(
          --war-transfer-focus-ring-color,
          var(--war-color-focus-ring, var(--_accent))
        );
      outline-offset: var(--war-transfer-focus-ring-offset, -3px);
    }
    .item,
    .button {
      min-block-size: max(var(--_row), var(--war-transfer-target-size, 24px));
    }
    .button {
      min-inline-size: max(
        var(--_target),
        var(--war-transfer-target-size, 24px)
      );
    }
    .root[data-density='compact'] .item,
    .root[data-density='compact'] .button {
      min-block-size: var(--war-transfer-target-size, 24px);
    }
    @media (pointer: coarse) {
      .item,
      .button {
        min-block-size: max(44px, var(--war-transfer-target-size, 24px));
      }
    }
    .item-move {
      margin-inline-start: auto;
    }
    .item[data-moved] {
      transition: background-color var(--war-transfer-duration, 150ms);
      box-shadow: inset 0 0 0 2px var(--_accent);
    }
    :host([reduced-motion='always']) *,
    :host([reduced-motion='always']) *::before,
    :host([reduced-motion='always']) *::after {
      animation: none !important;
      transition: none !important;
    }
`;
