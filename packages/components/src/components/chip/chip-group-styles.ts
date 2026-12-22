import { css, type CSSResultGroup } from 'lit';
import { reducedMotion } from '../../base/styles.js';
import { WarElement } from '../../base/war-element.js';

/** Styles of the chip group component. */
export const chipGroupStyles: CSSResultGroup = [
  WarElement.styles,
  reducedMotion,
  css`
    :host {
      display: block;
      position: relative;
      --war-chip-group-gap: var(--war-space-sm);
    }
    :host([hidden]) {
      display: none;
    }
    [part='base'] {
      display: flex;
      flex-direction: column;
      gap: var(--war-space-xs);
      min-inline-size: 0;
    }
    .item {
      display: contents;
    }
    [part='label'] {
      font-size: var(--war-font-size-sm);
      font-weight: var(--war-font-weight-semibold);
      overflow-wrap: anywhere;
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
    }
    .viewport {
      position: relative;
      min-inline-size: 0;
    }
    [part='chips'] {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--war-chip-group-gap);
      min-inline-size: 0;
    }
    :host([scrollable]) [part='chips'] {
      flex-wrap: nowrap;
      overflow-x: auto;
      overscroll-behavior-inline: contain;
      touch-action: pan-x;
      scrollbar-width: none;
      padding-block: var(--war-space-xs);
      padding-inline: var(--war-space-xs);
    }
    :host([scrollable]) [part='chips']::-webkit-scrollbar {
      display: none;
    }
    :host([scrollable]) ::slotted(*) {
      flex: none;
    }
    ::slotted([data-war-overflow]) {
      display: none !important;
    }
    :host([loading]) [part='chips'] ::slotted(*) {
      display: none !important;
    }
    [part='filters'] {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--war-space-sm);
      font-size: var(--war-font-size-sm);
    }
    [part='clear'] {
      padding-inline: var(--war-space-sm);
      padding-block: var(--war-space-xs);
      border: 0;
      background: transparent;
      color: var(--war-color-primary);
      font: inherit;
      text-decoration: underline;
      cursor: pointer;
    }
    [part='more'],
    [part='scroll-start'],
    [part='scroll-end'] {
      flex: none;
      min-block-size: var(--war-control-block-size);
      min-inline-size: var(--war-control-block-size);
      padding-inline: var(--war-space-sm);
      border: var(--war-border-width) solid var(--war-color-border);
      border-radius: var(--war-radius-lg);
      background: var(--war-color-surface);
      color: var(--war-color-on-surface);
      font: inherit;
      font-size: var(--war-font-size-sm);
      cursor: pointer;
    }
    [part='more']:hover,
    [part='scroll-start']:hover,
    [part='scroll-end']:hover {
      background: color-mix(
        in srgb,
        currentColor 12%,
        var(--war-color-surface)
      );
    }
    [part='scroll-start'],
    [part='scroll-end'] {
      position: absolute;
      inset-block: 0;
      margin-block: auto;
      z-index: 1;
      padding-inline: 0;
    }
    [part='scroll-start'] {
      inset-inline-start: 0;
    }
    [part='scroll-end'] {
      inset-inline-end: 0;
    }
    [part='scroll-start'] span,
    [part='scroll-end'] span {
      display: inline-block;
    }
    :host(:dir(rtl)) [part='scroll-start'] span,
    :host(:dir(rtl)) [part='scroll-end'] span {
      transform: scaleX(-1);
    }
    .fade {
      position: absolute;
      inset-block: 0;
      inline-size: var(--war-space-xl, var(--war-space-lg));
      pointer-events: none;
    }
    .fade[data-edge='start'] {
      inset-inline-start: 0;
      background: linear-gradient(
        to right,
        var(--war-color-surface),
        transparent
      );
    }
    .fade[data-edge='end'] {
      inset-inline-end: 0;
      background: linear-gradient(
        to left,
        var(--war-color-surface),
        transparent
      );
    }
    :host(:dir(rtl)) .fade[data-edge='start'] {
      background: linear-gradient(
        to left,
        var(--war-color-surface),
        transparent
      );
    }
    :host(:dir(rtl)) .fade[data-edge='end'] {
      background: linear-gradient(
        to right,
        var(--war-color-surface),
        transparent
      );
    }
    [part='skeleton'] {
      display: inline-block;
      inline-size: calc(var(--war-control-block-size) * 2.5);
      block-size: var(--war-control-block-size);
      border-radius: calc(var(--war-radius-lg) * 100);
      background: var(--war-color-neutral-container, var(--war-color-surface));
      animation: war-chip-group-pulse 1.2s ease-in-out infinite;
    }
    @keyframes war-chip-group-pulse {
      50% {
        opacity: 0.5;
      }
    }
    @media (forced-colors: active) {
      [part='skeleton'] {
        border: var(--war-border-width) solid GrayText;
      }
      [part='more'],
      [part='scroll-start'],
      [part='scroll-end'] {
        border-color: ButtonText;
      }
    }
    @media print {
      [part='scroll-start'],
      [part='scroll-end'],
      .fade {
        display: none;
      }
      :host([scrollable]) [part='chips'] {
        flex-wrap: wrap;
        overflow: visible;
      }
    }
  `,
];
