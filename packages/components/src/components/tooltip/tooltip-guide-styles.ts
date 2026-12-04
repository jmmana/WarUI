import { css } from 'lit';
import { reducedMotion } from '../../base/styles.js';

export const tooltipGuideStyles = [
  reducedMotion,
  css`
    :host {
      display: inline;
    }
    [hidden] {
      display: none !important;
    }
    [part='beacon'],
    [part='panel'],
    [part='spotlight'] {
      position: fixed;
      inset: auto;
      margin: 0;
    }
    [part='beacon'],
    [part='panel'] {
      visibility: hidden;
      z-index: var(--war-z-tooltip, 1600);
    }
    [data-positioned] {
      visibility: visible;
    }
    [part='beacon'] {
      border: 2px solid var(--war-color-surface, Canvas);
      border-radius: 50%;
      inline-size: 1.4rem;
      block-size: 1.4rem;
      padding: 0;
      background: var(--war-color-primary, Highlight);
      color: var(--war-color-on-primary, HighlightText);
      cursor: pointer;
    }
    [part='beacon'][data-pulse] {
      animation: guide-pulse 1.8s ease-out infinite;
    }
    @keyframes guide-pulse {
      from {
        box-shadow: 0 0 0 0 currentColor;
      }
      60%,
      to {
        box-shadow: 0 0 0 0.45rem transparent;
      }
    }
    [part='panel'] {
      max-inline-size: min(22rem, calc(100vw - 1rem));
      border: 1px solid var(--war-color-border, CanvasText);
      border-radius: var(--war-radius-md, 0.5rem);
      padding: var(--war-space-md, 0.75rem);
      background: var(--war-color-surface, Canvas);
      color: var(--war-color-on-surface, CanvasText);
      overflow-wrap: anywhere;
    }
    [part='panel'][data-nudge] {
      pointer-events: none;
    }
    [part='panel'][data-fading] {
      animation: guide-fade 140ms ease-out both;
    }
    @keyframes guide-fade {
      to {
        opacity: 0;
      }
    }
    [part='spotlight'] {
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      max-inline-size: none;
      max-block-size: none;
      border: 0;
      padding: 0;
      background: transparent;
      overflow: hidden;
      pointer-events: none;
      z-index: calc(var(--war-z-tooltip, 1600) - 1);
    }
    [data-shade] {
      position: absolute;
      background: var(--war-tooltip-guide-scrim, CanvasText);
      opacity: 0.62;
    }
    [part='spotlight'][data-block] [data-shade] {
      pointer-events: auto;
    }
    [part='banner'],
    [part='actions'] {
      display: flex;
      gap: var(--war-space-xs, 0.25rem);
      flex-wrap: wrap;
      align-items: center;
    }
    [part='banner'] {
      background: var(--war-color-surface, Canvas);
      border: 1px solid var(--war-color-border, CanvasText);
      padding: var(--war-space-xs, 0.25rem);
    }
    p {
      margin: 0 0 0.5rem;
    }
    [data-announce] {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    @media print {
      [part='beacon'],
      [part='panel'],
      [part='spotlight'],
      [part='banner'] {
        display: none !important;
      }
    }
  `,
] as const;
