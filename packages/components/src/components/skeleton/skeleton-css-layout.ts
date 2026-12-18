import { css } from 'lit';

/** Inline, placeholder, item, block and slotted layout of the skeleton. */
export const skeletonCssLayout = css`
    :host([density='compact']) {
      --_pitch: var(--war-skeleton-line-pitch, 1.4em);
    }
    :host([density='spacious']) {
      --_pitch: var(--war-skeleton-line-pitch, 1.9em);
    }
    :host([inline]) {
      display: inline-block;
      vertical-align: middle;
    }
    :host([inline]) .placeholder {
      inline-size: var(--_w, 5em);
    }
    :host([inline]) .line {
      block-size: var(--_h, var(--_lh));
    }
    :host([hidden]) {
      display: none;
    }
    :host([keep-mounted]) {
      position: relative;
    }
    .content.kept {
      position: absolute;
      inset-block-start: 0;
      inset-inline-start: 0;
      inline-size: 100%;
      visibility: hidden;
      pointer-events: none;
    }
    .placeholder {
      --_lg: var(
        --war-skel-line-gap,
        var(--war-skeleton-line-gap, calc(var(--_pitch) - var(--_lh)))
      );
      display: grid;
      gap: var(--_ig, calc(var(--_gap) * 2));
      inline-size: var(--_w, 100%);
      max-inline-size: var(--_maxw, none);
      min-inline-size: var(--_minw, 0);
      max-block-size: var(--_maxh, none);
      min-block-size: var(--_minh, 0);
      box-sizing: border-box;
      overflow-anchor: none;
    }
    :host(:not([inline])) .placeholder {
      max-inline-size: var(--_maxw, 100%);
    }
    .placeholder.clip {
      overflow: hidden;
    }
    .sr-only bdi {
      unicode-bidi: isolate;
    }
    .item {
      display: grid;
      gap: var(--_gap);
      min-inline-size: 0;
    }
    .item.list-item {
      grid-template-columns: auto 1fr;
      align-items: center;
      column-gap: calc(var(--_gap) * 1.5);
    }
    .body {
      display: grid;
      gap: var(--_lg);
    }
    .block {
      background-color: var(--_color);
      border-radius: var(--_radius);
      position: relative;
      overflow: hidden;
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    :host([bordered]) .block {
      box-shadow: inset 0 0 0 var(--war-border-width, 1px) var(--_border);
    }
    .line {
      block-size: var(--_lh);
      inline-size: 100%;
      justify-self: start;
    }
    .rect,
    .card .media {
      block-size: var(--_h, 6rem);
    }
    .ratio.rect,
    .card .ratio.media {
      block-size: var(--_h, auto);
      aspect-ratio: var(--_ar);
    }
    .circle {
      inline-size: var(--_d, 3rem);
      block-size: var(--_d, 3rem);
      border-radius: 50%;
    }
    ::slotted([slot='placeholder']) {
      background: linear-gradient(
        90deg,
        var(--_color) 30%,
        var(--_highlight) 50%,
        var(--_color) 70%
      );
      background-size: 300% 100%;
      border-radius: var(--_radius);
      animation: war-skeleton-slot var(--_dur) linear infinite;
      animation-delay: var(--_phase, 0s);
    }
    .placeholder[dir='rtl'] ::slotted([slot='placeholder']) {
      animation-direction: reverse;
    }
    :host([animation='none']) ::slotted([slot='placeholder']),
    :host([animation='pulse']) ::slotted([slot='placeholder']) {
      background: var(--_color);
      animation: none;
    }
    :host([animation='pulse']) ::slotted([slot='placeholder']) {
      animation: war-skeleton-pulse var(--_dur) ease-in-out infinite;
    }
    :host([animated='false']) ::slotted([slot='placeholder']) {
      animation: none;
    }
    .list-item .media {
      inline-size: 2.5rem;
      block-size: 2.5rem;
      border-radius: 50%;
    }
`;
