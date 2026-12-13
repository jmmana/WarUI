import { css } from 'lit';

/**
 * The visual skin. It holds no physical left or right, and every value comes
 * from a `--war-vs-*` token through the fallback chain. `skin='none'` and
 * `headless` switch it off; the structural styles stay in the main sheet.
 */
export const virtualScrollerSkinStyles = css`
  :host {
    --_vs-bg: var(--war-vs-item-bg, var(--_surface, Canvas));
    --_vs-fg: var(--war-vs-item-fg, var(--_text, CanvasText));
    --_vs-hover: var(
      --war-vs-item-bg-hover,
      color-mix(in srgb, var(--_vs-fg) 8%, var(--_vs-bg))
    );
    --_vs-selected: var(
      --war-vs-item-bg-selected,
      color-mix(in srgb, var(--_vs-fg) 16%, var(--_vs-bg))
    );
    --_vs-divider: var(
      --war-vs-divider-color,
      color-mix(in srgb, var(--_vs-fg) 20%, var(--_vs-bg))
    );
    --_vs-ring: var(--war-vs-focus-ring-color, var(--_accent, Highlight));
    --_vs-ring-width: var(--war-vs-focus-ring-width, 3px);
    --_vs-duration: var(--war-vs-duration, 150ms);
    --_vs-easing: var(--war-vs-easing, ease-out);
    --_vs-radius: var(--war-vs-radius, var(--_radius, 4px));
  }
  :host([theme='light']) {
    color-scheme: light;
  }
  :host([theme='dark']) {
    color-scheme: dark;
  }
  :host([theme='dark']),
  :host([theme='light']),
  :host([theme='high-contrast']) {
    --_vs-bg: var(--war-vs-item-bg, Canvas);
    --_vs-fg: var(--war-vs-item-fg, CanvasText);
    --_vs-ring: var(--war-vs-focus-ring-color, Highlight);
  }
  :host([theme='auto']) {
    color-scheme: light dark;
  }
  :host([theme='high-contrast']) {
    --_vs-hover: var(--war-vs-item-bg-hover, Canvas);
    --_vs-selected: var(--war-vs-item-bg-selected, Canvas);
    --_vs-divider: var(--war-vs-divider-color, CanvasText);
    --_vs-ring-width: var(--war-vs-focus-ring-width, 4px);
  }
  :host([theme='high-contrast']) .item[data-selected] {
    border-inline-start: 6px solid var(--_vs-ring);
    text-decoration: underline;
  }
  :host([theme='high-contrast']) .item[data-selected]::before {
    content: '\\2713\\00a0';
  }
  :host([theme='high-contrast']) .item[aria-disabled='true'] {
    text-decoration: line-through;
    border-block-end-style: dashed;
  }
  :host(:not([skin='none']):not([headless])) .viewport {
    background: var(--_vs-bg);
    color: var(--_vs-fg);
    font-family: var(--war-vs-font-family, inherit);
    font-size: var(--war-vs-font-size, inherit);
    scrollbar-color: var(--war-vs-native-scrollbar-color, auto);
    scrollbar-width: var(--war-vs-native-scrollbar-width, auto);
  }
  :host(:not([skin='none']):not([headless])) .viewport:focus-visible {
    outline-color: var(--_vs-ring);
    outline-width: var(--_vs-ring-width);
  }
  :host(:not([skin='none']):not([headless])) .item {
    padding-inline: var(--war-vs-item-padding-inline, 12px);
    padding-block: var(--war-vs-item-padding-block, 4px);
    border-block-end: 1px solid var(--_vs-divider);
    background: var(--_vs-bg);
    color: var(--_vs-fg);
    transition: background-color var(--_vs-duration) var(--_vs-easing);
  }
  :host(:not([skin='none']):not([headless])) .item:hover {
    background: var(--_vs-hover);
  }
  :host(:not([skin='none']):not([headless])) .item[data-selected] {
    background: var(--_vs-selected);
  }
  :host(:not([skin='none']):not([headless])) .item:focus-visible,
  :host(:not([skin='none']):not([headless])) .item[data-focused] {
    outline: var(--_vs-ring-width) solid var(--_vs-ring);
    outline-offset: -2px;
  }
  :host(:not([skin='none']):not([headless])) .slot-header,
  :host(:not([skin='none']):not([headless])) .sticky-header {
    background: var(--war-vs-group-header-bg, var(--_vs-bg));
  }
  :host(:not([skin='none']):not([headless])) .state {
    color: var(--war-vs-empty-fg, var(--_vs-fg));
  }
  :host(:not([skin='none']):not([headless])) .skeleton {
    background: var(--war-vs-skeleton-color, var(--_vs-divider));
    animation-name: var(--war-vs-skeleton-animation, war-vs-pulse);
  }
  :host([skin='none']) .viewport,
  :host([headless]) .viewport {
    border: 0;
    border-radius: 0;
    contain: strict;
  }
  :host([data-custom-scrollbar]) .viewport {
    scrollbar-width: none;
  }
  :host([data-custom-scrollbar]) .track {
    inline-size: var(--war-vs-scrollbar-size, var(--war-vs-target, 24px));
    background: var(--war-vs-track-color, transparent);
  }
  :host([data-custom-scrollbar]) .thumb {
    background: var(--war-vs-thumb-color, var(--_vs-divider));
  }
  :host([scrollbar-visibility='hover']) .track,
  :host([scrollbar-visibility='scrolling']) .track {
    opacity: 0;
    transition: opacity var(--_vs-duration) var(--_vs-easing);
  }
  :host([scrollbar-visibility='hover']:hover) .track,
  :host([scrollbar-visibility='scrolling'][data-scrolling]) .track {
    opacity: 1;
  }
  :host([theme='auto']) {
    --_vs-scheme: auto;
  }
  @media (prefers-color-scheme: dark) {
    :host([theme='auto']) {
      --_vs-bg: var(--war-vs-item-bg, Canvas);
      --_vs-fg: var(--war-vs-item-fg, CanvasText);
    }
  }
  :host([motion='none']),
  :host([motion='reduced']) {
    --war-vs-duration: 0s;
  }
  :host([motion='none']) .skeleton,
  :host([motion='reduced']) .skeleton {
    animation: none;
  }
  @media (forced-colors: active) {
    :host([data-custom-scrollbar]) .viewport {
      scrollbar-width: auto;
    }
    :host .item {
      border-block-end-color: CanvasText;
    }
    :host .item:focus-visible,
    :host .item[data-focused] {
      outline-color: Highlight;
    }
  }
`;
