import { css } from 'lit';

/** Styles (layout) for WarCollapse. */
export const COLLAPSE_LAYOUT_STYLES = css`
      :host([data-dir='rtl']) {
        direction: rtl;
      }
      :host([data-dir='ltr']) {
        direction: ltr;
      }
      button,
      [part='panel'] {
        writing-mode: var(--war-collapse-writing-mode, horizontal-tb);
        line-height: var(--war-collapse-line-height, normal);
      }
      :host([writing-mode^='vertical']) button,
      :host([writing-mode^='sideways']) button {
        inline-size: auto;
        block-size: 100%;
        padding-block: var(--war-space-md, 0.75rem);
        padding-inline: 0;
      }
      [part='label'] {
        flex: 1 1 auto;
        min-inline-size: 0;
        overflow-wrap: anywhere;
        unicode-bidi: isolate;
      }
      [part='meta'] {
        white-space: nowrap;
        unicode-bidi: isolate;
        font-variant-numeric: tabular-nums;
      }
      [part='indicator'] {
        text-orientation: upright;
      }
      [part='pseudo'] {
        font-size: 0.7em;
        border: 1px dashed currentcolor;
        padding-inline: 0.25em;
      }
      :host([hidden]),
      [hidden] {
        display: none;
      }
      [part='header'] {
        position: relative;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--war-collapse-header-gap, var(--war-space-sm, 0.5rem));
        border: var(--war-border-width, 1px) solid
          var(--war-color-border, currentColor);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface, Canvas);
      }
      :host([sticky-header]) [part='header'] {
        position: sticky;
        inset-block-start: var(--war-collapse-sticky-offset, 0px);
        z-index: var(--war-collapse-header-z-index, 1);
      }
      .heading,
      .copy {
        flex: 1 1 0;
        min-inline-size: 0;
      }
      .heading.icon-only {
        flex: 0 0 auto;
      }
      .icon-only.icon-start {
        order: -1;
      }
      .copy.icon-only {
        padding-inline: var(--war-space-sm, 0.5rem);
        writing-mode: var(--war-collapse-writing-mode, horizontal-tb);
        line-height: var(--war-collapse-line-height, normal);
      }
      .visually-hidden {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      button {
        --war-collapse-min-size: 2.75rem;
        inline-size: 100%;
        border: var(--war-collapse-trigger-border, 0);
        border-radius: var(--war-radius-md);
        background: var(--war-collapse-trigger-background, transparent);
        color: inherit;
        font: inherit;
        text-align: start;
        display: flex;
        align-items: center;
        gap: var(--war-space-sm, 0.5rem);
        min-block-size: var(--war-collapse-min-size);
        min-inline-size: min(100%, var(--war-collapse-min-size));
        padding-inline: var(--war-space-md, 0.75rem);
        cursor: pointer;
      }
      [data-trigger-area='header']:not([data-disabled]) {
        cursor: pointer;
      }
      :host([size='sm']) button {
        --war-collapse-min-size: 2rem;
      }
      :host([size='lg']) button {
        --war-collapse-min-size: 3.25rem;
      }
      :host([touch-targets]) button,
      :host([touch-targets][size='sm']) button {
        --war-collapse-min-size: max(2.75rem, 44px);
      }
      @media (pointer: coarse) {
        button {
          --war-collapse-min-size: max(2.75rem, 44px);
        }
      }
      button:focus-visible {
        outline: var(--war-focus-ring-width, 2px) solid
          var(--war-color-focus, Highlight);
        outline-offset: 2px;
      }
      [part='alternative'] {
        padding: var(--war-space-sm, 0.5rem);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        overflow-wrap: anywhere;
        max-inline-size: 100%;
      }
      [part='alternative'] {
        display: block;
        margin-block-start: var(--war-space-xs, 0.25rem);
      }
      [part='panel'] {
        border-inline-start: var(--war-border-width, 1px) solid transparent;
      }
      button:disabled {
        color: var(--war-color-on-surface-subtle, inherit);
        cursor: default;
      }
      .title,
      :host([compact]) .subtitle,
      :host([compact]) [part='meta'] {
        display: none;
      }
      .subtitle {
        display: block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .subtitle,
      .reason {
        font-size: var(--war-font-size-sm, 0.875em);
      }
      .reason {
        margin: 0;
        padding: 0 var(--war-space-sm, 0.5rem) var(--war-space-xs, 0.25rem);
        flex-basis: 100%;
        overflow-wrap: anywhere;
      }
      [part='icon'] {
        flex: 0 0 auto;
        display: inline-grid;
        place-items: center;
        min-inline-size: 1em;
      }
      .chevron {
        transition: transform 150ms ease;
      }
      [aria-expanded='true'] .chevron {
        transform: rotate(180deg);
      }
      [part='actions'],
      .extras,
      [part='progress'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-collapse-actions-gap, var(--war-space-xs, 0.25rem));
        max-inline-size: 100%;
        min-inline-size: 0;
      }
      [part='status'],
      [part='progress'] {
        padding-inline: var(--war-space-xs, 0.25rem);
        overflow-wrap: anywhere;
      }
      ::slotted([slot='actions']),
      ::slotted([slot='header']) {
        max-inline-size: 100%;
      }
      [part='status'] {
        border: 1px solid currentColor;
        border-radius: var(--war-radius-sm, 0.25rem);
      }
      progress {
        max-inline-size: min(6rem, 100%);
      }
      [part='tooltip'] {
        position: absolute;
        z-index: 2;
        inset-block-start: 100%;
        inset-inline-start: 0;
        max-inline-size: min(28rem, 100%);
        padding: var(--war-space-sm, 0.5rem);
        border: 1px solid currentColor;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface, Canvas);
        color: var(--war-color-on-surface, CanvasText);
        overflow-wrap: anywhere;
      }
      [part='tooltip'] p {
        margin: 0;
      }
      [part='content'] {
        display: flow-root;
        padding: var(--war-space-md, 0.75rem);
        overflow-wrap: anywhere;
      }
      [part='panel'] {
        max-block-size: var(--war-collapse-max-height, none);
        overflow: auto;
      }
      [part='panel'][data-preview] [part='content'] {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: var(--war-collapse-preview-lines);
        overflow: clip;
      }
      :host([orientation='horizontal']) {
        display: grid;
        grid-template-columns: max-content minmax(0, 1fr);
        align-items: start;
      }
      :host([orientation='horizontal']) [part='header'] {
        min-inline-size: var(--war-collapse-collapsed-size, 2.75rem);
      }
      :host([orientation='horizontal']) [part='panel'] {
        min-inline-size: 0;
      }
`;
