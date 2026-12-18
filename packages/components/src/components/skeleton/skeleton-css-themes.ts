import { css } from 'lit';

/** Density and theme attributes, screen-reader text and test mode of the skeleton. */
export const skeletonCssThemes = css`
    :host([data-density='compact']) {
      --_dlh: 0.7em;
      --_dgap: var(--war-space-xs, 0.25rem);
    }
    :host([data-density='spacious']) {
      --_dlh: 1.05em;
      --_dgap: var(--war-space-md, 1rem);
    }
    :host([data-skel-theme='light']),
    :host([data-skel-theme='dark']),
    :host([data-skel-theme='high-contrast']) {
      --_color: var(
        --war-skel-bg,
        var(--war-skeleton-color, color-mix(in oklab, CanvasText 12%, Canvas))
      );
      --_highlight: var(
        --war-skel-highlight,
        var(
          --war-skeleton-highlight,
          color-mix(in oklab, CanvasText 10%, transparent)
        )
      );
      --_border: var(
        --war-skel-border,
        color-mix(in oklab, CanvasText 22%, transparent)
      );
    }
    :host([data-skel-theme='light']) .placeholder,
    :host([data-skel-theme='light']) ::slotted([slot='placeholder']) {
      color-scheme: light;
    }
    :host([data-skel-theme='dark']) .placeholder,
    :host([data-skel-theme='dark']) ::slotted([slot='placeholder']) {
      color-scheme: dark;
    }
    :host([data-skel-theme='dark']) {
      --_color: var(
        --war-skel-bg,
        var(--war-skeleton-color, color-mix(in oklab, CanvasText 16%, Canvas))
      );
      --_highlight: var(
        --war-skel-highlight,
        var(
          --war-skeleton-highlight,
          color-mix(in oklab, CanvasText 14%, transparent)
        )
      );
    }
    :host([data-skel-theme='high-contrast']) {
      --_color: var(
        --war-skel-bg,
        var(--war-skeleton-color, color-mix(in oklab, CanvasText 38%, Canvas))
      );
      --_highlight: var(
        --war-skel-highlight,
        var(
          --war-skeleton-highlight,
          color-mix(in oklab, CanvasText 55%, transparent)
        )
      );
      --_border: var(--war-skel-border, CanvasText);
    }
    .sr-only {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }
    :host([data-war-test-mode]) {
      --_dur: 0ms;
    }
    :host([data-war-test-mode]) .block,
    :host([data-war-test-mode]) .block::after,
    :host([data-war-test-mode]) ::slotted([slot='placeholder']),
    :host([data-war-test-mode]) .content.reveal {
      animation-duration: 0ms !important;
      animation-delay: 0ms !important;
      animation-iteration-count: 1 !important;
    }
`;
