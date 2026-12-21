import { css } from 'lit';

/** Layout, text and shape rules of the badge. */
export const badgeStylesBase = css`
      [part='items'] {
        display: inline-flex;
        flex-wrap: wrap;
        gap: var(--war-space-1, 0.25rem);
      }
      [part='item'] {
        padding-inline: var(--war-space-2, 0.5rem);
        border-radius: var(--war-radius-full, 999px);
        background: var(--war-color-surface-subtle, transparent);
        border: 1px solid currentcolor;
      }
      [part='item'][data-selected] {
        font-weight: 600;
      }
      [part='item'][data-disabled] {
        opacity: 0.5;
      }
      :host {
        display: inline-flex;
        max-inline-size: min(100%, var(--war-badge-max-inline-size, 20rem));
        vertical-align: middle;
        --war-badge-box: calc(
          var(--war-indicator-size-md) + var(--war-space-xs)
        );
        --war-badge-font: var(--war-font-size-sm);
        --war-badge-stack: 0px;
        --war-badge-edge-x: calc(
          var(--war-badge-box) / -2 + var(--war-badge-overlap, 0%)
        );
        --war-badge-edge-y: var(--war-badge-edge-x);
      }
      :host([overlap='circular']) {
        --war-badge-edge-x: calc(
          var(--war-badge-box) / -2 + var(--war-badge-overlap, 14.64%)
        );
        --war-badge-edge-y: var(--war-badge-edge-x);
      }
      :host([data-contained]) {
        --war-badge-edge-x: 0px;
        --war-badge-edge-y: 0px;
      }
      :host([data-flip-x]) {
        --war-badge-edge-x: 0px;
      }
      :host([data-flip-y]) {
        --war-badge-edge-y: 0px;
      }
      :host([secondary]) {
        --war-badge-stack: calc(var(--war-badge-box) + var(--war-space-xs));
      }
      :host([hidden]) {
        display: none;
      }
      :host([size='sm']) {
        --war-badge-box: var(--war-indicator-size-md);
        --war-badge-font: var(--war-font-size-xs);
      }
      :host([size='lg']) {
        --war-badge-box: var(--war-indicator-size-lg);
        --war-badge-font: var(--war-font-size-md);
      }
      [part='base'] {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(
          --war-badge-gap,
          var(--war-badge-density-gap, var(--war-space-xs))
        );
        min-block-size: var(--war-badge-box);
        max-inline-size: 100%;
        padding-inline: var(
          --war-badge-padding-inline,
          var(--war-badge-density-padding, var(--war-space-sm))
        );
        padding-block: 0;
        border: var(--war-badge-border-width, var(--war-border-width)) solid
          var(--war-badge-border, var(--war-badge-stroke));
        border-radius: var(--war-badge-radius, var(--war-radius-md));
        background: var(
          --war-badge-background,
          var(--war-badge-custom-fill, var(--war-badge-fill))
        );
        color: var(--war-badge-foreground, var(--war-badge-text));
        font-family: var(--war-badge-font-family, var(--war-font-family));
        font-size: var(--war-badge-font-size, var(--war-badge-font));
        font-weight: var(
          --war-badge-font-weight,
          var(--war-font-weight-semibold)
        );
        font-variant-numeric: var(--war-badge-numeric, tabular-nums);
        line-height: 1;
        white-space: nowrap;
        box-shadow:
          var(--war-badge-ring-shadow, 0 0 0 0 transparent),
          var(
            --war-badge-shadow,
            var(--war-badge-elevation-shadow, 0 0 0 0 transparent)
          ),
          var(--war-badge-state-shadow, 0 0 0 0 transparent);
      }
      [part='base'][data-shape='circle'],
      [part='base'][data-shape='pill'] {
        min-inline-size: var(--war-badge-box);
      }
      [part='base'][data-shape='circle'] {
        padding-inline: 0;
        border-radius: var(--war-badge-radius, var(--war-radius-full));
      }
      [part='base'][data-shape='pill'] {
        border-radius: var(--war-badge-radius, var(--war-radius-full));
      }
      :host([data-density='compact']) {
        --war-badge-density-padding: var(--war-space-xs);
        --war-badge-density-gap: var(--war-space-2xs);
      }
      :host([data-density='comfortable']) {
        --war-badge-density-padding: var(--war-space-sm);
        --war-badge-density-gap: var(--war-space-xs);
      }
      :host([data-density='spacious']) {
        --war-badge-density-padding: var(--war-space-md);
        --war-badge-density-gap: var(--war-space-sm);
      }
      [part='count'] {
        display: inline;
      }
      [part='suffix'],
      [part='delta'] {
        unicode-bidi: isolate;
      }
      [part='delta'] {
        font-size: 0.85em;
      }
      :host([data-hidden]) {
        visibility: hidden;
      }
      [part='base'][data-dot] [part='label'],
      [part='base'][data-dot] [part='icon'],
      [part='base'][data-dot] [part='suffix'],
      [part='base'][data-dot] [part='delta'] {
        display: none;
      }
      :host([data-pop]) [part='base'] {
        animation: war-badge-pop var(--war-duration-slow, 250ms) ease-out;
      }
      @keyframes war-badge-pop {
        0% {
          transform: scale(1);
        }
        40% {
          transform: scale(1.25);
        }
        100% {
          transform: scale(1);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([data-pop]) [part='base'] {
          animation: none;
        }
      }
      [part='dot'] {
        display: inline-block;
        flex: none;
        inline-size: var(--war-indicator-size-xs);
        block-size: var(--war-indicator-size-xs);
        border-radius: var(--war-radius-full);
        background: currentcolor;
      }
      [part='dot'][hidden],
      [part='empty'][hidden],
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-start: calc(100% + var(--war-space-xs));
        inset-inline-start: 0;
        z-index: var(--war-z-dropdown);
        inline-size: max-content;
        max-inline-size: 16rem;
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        box-shadow: var(--war-elevation-md);
        font-size: var(--war-font-size-sm);
        font-weight: var(--war-font-weight-normal);
        white-space: normal;
        overflow-wrap: anywhere;
        visibility: hidden;
      }
      :host(:hover:not([data-tooltip-dismissed])) [part='tooltip'],
      :host(:focus-within:not([data-tooltip-dismissed])) [part='tooltip'] {
        visibility: visible;
      }
      [part='base'][data-selected] {
        --war-badge-ring-shadow: 0 0 0 var(--war-focus-width)
          var(--war-color-focus-ring);
      }
      [part='base'][data-disabled][data-variant][data-appearance] {
        --war-badge-fill: var(--war-color-disabled);
        --war-badge-text: var(--war-color-on-disabled);
        --war-badge-stroke: var(--war-color-border-subtle);
      }
`;
