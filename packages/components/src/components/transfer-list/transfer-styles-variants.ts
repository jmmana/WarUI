import { css } from 'lit';

/** CSS rules for variants of the transfer list. */
export const transferStylesVariants = css`
    .group-body,
    .group-body > ul {
      display: contents;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .summary {
      padding: var(--war-space-xs) var(--war-space-sm);
      font-size: 0.875em;
      color: var(--_muted);
    }
    .text[data-isolate] {
      unicode-bidi: isolate;
    }
    .pane {
      padding-inline-start: var(--war-transfer-padding-inline-start, 0);
      border-inline-start: var(
        --war-transfer-border-inline-start,
        1px solid var(--_border)
      );
      border-start-start-radius: var(
        --war-transfer-radius-start-start,
        var(--_radius)
      );
      min-inline-size: var(--war-transfer-min-panel-width, 0);
    }
    .button[data-mirror='true'] {
      scale: -1 1;
    }
    .root[data-label-overflow='wrap'] .button {
      white-space: normal;
    }
    .root[data-label-overflow='ellipsis'] .button {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .root[data-hyphenate='true'] .item,
    .root[data-hyphenate='true'] .button {
      hyphens: auto;
      overflow-wrap: anywhere;
    }
    .root[data-overflow='ellipsis'] .text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .root[data-drop-position='inline-start'] .item[data-drop] {
      box-shadow: none;
      border-inline-start: 3px solid var(--_accent);
    }
    .sr-only,
    :host([size='sm']) {
      --war-transfer-size-font: 0.875rem;
      --war-transfer-size-item-height: 1.75rem;
      --war-transfer-size-icon: 0.875rem;
      --war-transfer-size-button: 1.5rem;
    }
    :host([size='lg']) {
      --war-transfer-size-font: 1.125rem;
      --war-transfer-size-item-height: 2.75rem;
      --war-transfer-size-icon: 1.25rem;
      --war-transfer-size-button: 2.75rem;
    }
    :host([density='compact']) {
      --war-transfer-density-padding: 0.25rem;
      --war-transfer-density-gap: 0.25rem;
    }
    :host([density='comfortable']) {
      --war-transfer-density-padding: 0.75rem;
      --war-transfer-density-gap: 0.75rem;
    }
    :host([density='spacious']) {
      --war-transfer-density-padding: 1rem;
      --war-transfer-density-gap: 1.25rem;
    }
    :host([data-war-theme='light']) {
      color-scheme: light;
    }
    :host([data-war-theme='dark']) {
      color-scheme: dark;
    }
    :host([data-war-theme='high-contrast']) {
      color-scheme: light dark;
      --_surface: Canvas;
      --_text: CanvasText;
      --_muted: CanvasText;
      --_border: CanvasText;
      --_accent: Highlight;
      --_on-accent: HighlightText;
      --war-transfer-focus-ring-width: 4px;
    }
    :host([data-war-theme='high-contrast'])
      .item[aria-selected='true']::before {
      content: var(--war-transfer-selected-indicator, '✓');
      margin-inline-end: var(--war-space-xs, 0.25rem);
    }
    :host([data-war-theme='high-contrast']) .item[aria-disabled='true'] {
      border: 1px dashed currentColor;
      text-decoration: line-through;
    }
    :host([force-state='focus']) .item[tabindex='0'] {
      outline: var(--war-transfer-focus-ring-width, 3px) solid
        var(--war-transfer-focus-ring-color, var(--_accent));
      outline-offset: var(--war-transfer-focus-ring-offset, -3px);
    }
    .item[data-entering] {
      animation: war-transfer-fade var(--war-transfer-motion-duration, 150ms)
        var(--war-transfer-motion-easing, ease) both;
      animation-delay: calc(
        var(--_i, 0) * var(--war-transfer-motion-stagger, 20ms)
      );
    }
    .root[data-animation='slide'] .item[data-entering] {
      animation-name: war-transfer-slide;
    }
    .root[data-animation='scale'] .item[data-entering] {
      animation-name: war-transfer-scale;
    }
    @keyframes war-transfer-fade {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
    @keyframes war-transfer-slide {
      from {
        opacity: 0;
        transform: translateX(-0.5rem);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }
    @keyframes war-transfer-scale {
      from {
        opacity: 0;
        transform: scale(0.9);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .item[data-entering] {
        animation-duration: var(--war-transfer-motion-reduced-duration, 0ms);
        transform: none;
      }
    }
    :host([reduced-motion='always']) .item[data-entering] {
      transform: none;
    }
    .icon {
      inline-size: var(--war-transfer-icon-size, 1em);
      color: inherit;
    }
    .live {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
`;
