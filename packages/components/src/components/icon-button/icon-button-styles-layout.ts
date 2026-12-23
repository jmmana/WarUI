import { css } from 'lit';
import { toneStyles } from '../../base/variants.js';

/** Styles (layout) for WarIconButton. */
export const ICON_BUTTON_LAYOUT_STYLES = css`
      :host {
        display: inline-block;
        --war-icon-button-fill: var(--war-color-primary);
        --war-icon-button-text: var(--war-color-on-primary);
        --war-icon-button-stroke: var(--war-color-primary);
        --_icon: 1.5rem;
        --_radius: var(--war-radius-md);
      }
      :host([size='xs']) {
        --_icon: 1rem;
      }
      :host([size='sm']) {
        --_icon: 1.25rem;
      }
      :host([size='lg']) {
        --_icon: 1.75rem;
      }
      :host([size='xl']) {
        --_icon: 2rem;
      }
      :host([shape='circle']) {
        --_radius: 50%;
      }
      :host([shape='square']) {
        --_radius: 0;
      }
      :host([shape='pill']) {
        --_radius: 9999px;
      }
      ${toneStyles('icon-button')}
      [part='base'] {
        --_size: var(--war-icon-button-icon-size, var(--_icon));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-space-xs);
        min-inline-size: calc(var(--_size) + 2 * var(--war-space-sm));
        min-block-size: calc(var(--_size) + 2 * var(--war-space-sm));
        padding: var(--war-icon-button-padding, var(--war-space-sm));
        border: var(--war-border-width) solid var(--war-icon-button-stroke);
        border-radius: var(--war-icon-button-radius, var(--_radius));
        background: var(
          --war-icon-button-background,
          var(--war-icon-button-fill)
        );
        color: var(--war-icon-button-foreground, var(--war-icon-button-text));
        font: inherit;
        font-family: var(--war-font-family, inherit);
        font-size: calc(1em * var(--war-icon-button-font-scale, 1));
        text-decoration: none;
        cursor: pointer;
      }
      :host([density='comfortable']) [part='base'] {
        padding: var(--war-icon-button-padding, var(--war-space-sm));
      }
      :host([density='spacious']) [part='base'] {
        padding: var(--war-icon-button-padding, var(--war-space-md));
        min-inline-size: calc(var(--_size) + 2 * var(--war-space-md));
        min-block-size: calc(var(--_size) + 2 * var(--war-space-md));
      }
      :host([theme='light']) {
        color-scheme: light;
      }
      :host([theme='dark']) {
        color-scheme: dark;
      }
      :host([theme='auto']) {
        color-scheme: light dark;
      }
      @media print {
        :host([theme='dark']),
        :host([theme='auto']) {
          color-scheme: light;
        }
      }
      :host([theme='high-contrast']) {
        --war-icon-button-stroke: CanvasText;
        --war-icon-button-fill: Canvas;
        --war-icon-button-text: CanvasText;
        --war-border-width: 3px;
        color-scheme: light dark;
      }
      :host([theme='high-contrast']) [part='base']:focus-visible {
        outline: 4px solid Highlight;
        outline-offset: 3px;
      }
      :host([theme='high-contrast']) [part='base'][aria-pressed='true'] {
        border-style: double;
        text-decoration: underline;
      }
      :host([palette='sequential']) {
        --war-icon-button-fill: color-mix(
          in srgb,
          var(--war-color-primary) 70%,
          Canvas
        );
        --war-icon-button-stroke: var(--war-color-primary);
      }
      :host([palette='diverging']) {
        --war-icon-button-fill: var(--war-color-info);
        --war-icon-button-stroke: var(--war-color-warning);
        --war-icon-button-text: var(
          --war-color-on-info,
          var(--war-color-on-primary)
        );
      }
      :host([palette='categorical']) {
        --war-icon-button-fill: var(--war-color-success);
        --war-icon-button-stroke: var(--war-color-success);
        --war-icon-button-text: var(
          --war-color-on-success,
          var(--war-color-on-primary)
        );
      }
      [part='label'] {
        line-height: var(--war-icon-button-line-height, inherit);
        overflow: visible;
      }
      [part='label'][data-bidi='isolate'] {
        unicode-bidi: isolate;
      }
      [part='label'][data-bidi='plaintext'] {
        unicode-bidi: plaintext;
      }
      :host([writing-mode='vertical-rl']) [part='label'] {
        writing-mode: vertical-rl;
      }
      :host([writing-mode='vertical-lr']) [part='label'] {
        writing-mode: vertical-lr;
      }
      :host([writing-mode='horizontal-tb']) [part='label'] {
        writing-mode: horizontal-tb;
      }
      :host([pseudo-locale]) [part='base'] {
        direction: rtl;
      }
      [part='badge'] {
        font-variant-numeric: tabular-nums;
        font-size: calc(0.7rem * var(--war-icon-button-font-scale, 1));
      }
      :host([density='compact']) [part='base'] {
        padding: var(--war-space-xs);
        min-inline-size: var(--_size);
        min-block-size: var(--_size);
      }
      :host([density='compact']) {
        padding: var(--war-space-xs);
      }
      :host {
        position: relative;
      }
      :host([elevation='1']) [part='base'] {
        box-shadow: var(
          --war-shadow-sm,
          0 1px 3px color-mix(in srgb, currentColor 30%, transparent)
        );
      }
      :host([elevation='2']) [part='base'] {
        box-shadow: var(
          --war-shadow-md,
          0 3px 8px color-mix(in srgb, currentColor 30%, transparent)
        );
      }
      :host([elevation='3']) [part='base'] {
        box-shadow: var(
          --war-shadow-lg,
          0 8px 20px color-mix(in srgb, currentColor 35%, transparent)
        );
      }
      [part='badge'] {
        position: absolute;
        inset-block-start: 0;
        inset-inline-end: 0;
        transform: translate(25%, -25%);
        min-inline-size: 1.1em;
        block-size: 1.1em;
        padding-inline: 0.25em;
        box-sizing: border-box;
        border-radius: 9999px;
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
        font-size: 0.7rem;
        line-height: 1.1em;
        text-align: center;
        pointer-events: none;
      }
      :host(:dir(rtl)) [part='badge'] {
        transform: translate(-25%, -25%);
      }
      [part='badge'][data-dot] {
        min-inline-size: 0.6em;
        block-size: 0.6em;
        padding: 0;
      }
      [part='ring'] {
        position: absolute;
        inset: -3px;
        border-radius: var(--_radius);
        pointer-events: none;
        background: conic-gradient(
          var(--war-icon-button-stroke) calc(var(--_progress) * 1%),
          transparent 0
        );
        mask: radial-gradient(
          closest-side,
          transparent calc(100% - 3px),
          canvastext calc(100% - 2px)
        );
      }
      [part='indicator'] {
        position: absolute;
        inset-inline: 20%;
        inset-block-end: 0;
        block-size: 3px;
        border-radius: 2px;
        background: currentColor;
        pointer-events: none;
      }
      [part='indicator'][data-style='fill'] {
        inset: 0;
        block-size: auto;
        border-radius: var(--_radius);
        background: currentColor;
        opacity: 0.18;
      }
      [part='base'] {
        position: relative;
      }
      :host([reveal='hover']) {
        opacity: var(--war-icon-button-reveal, 0);
        transition: opacity 120ms;
      }
      :host([reveal='hover']:hover),
      :host([reveal='hover']:focus-within) {
        opacity: 1;
      }
      @media (hover: none) {
        :host([reveal='hover']) {
          opacity: 1;
        }
      }
`;
