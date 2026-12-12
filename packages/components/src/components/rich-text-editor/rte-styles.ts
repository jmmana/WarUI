import { css } from 'lit';
import { forcedColors, reducedMotion } from '../../base/styles.js';

export const richTextStyles = [
  css`
    :host {
      display: block;
    }
    :host([hidden]) {
      display: none;
    }
    :host([disabled]) .surface {
      opacity: 0.55;
      pointer-events: none;
    }
    .frame {
      border: 1px solid
        var(--war-rich-text-border, var(--war-color-border, ButtonBorder));
      border-radius: var(--war-rich-text-radius, 6px);
      background: var(
        --war-rich-text-surface,
        var(--war-color-surface, Canvas)
      );
      color: var(--war-rich-text-text, var(--war-color-on-surface, CanvasText));
    }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
      padding: 0.25rem;
      border-block-end: 1px solid
        var(--war-rich-text-border, var(--war-color-border, ButtonBorder));
    }
    .toolbar button {
      font: inherit;
      padding: 0.25rem 0.5rem;
      border: 1px solid
        var(--war-rich-text-border, var(--war-color-border, ButtonBorder));
      border-radius: 4px;
      background: var(--war-color-surface, ButtonFace);
      color: inherit;
      cursor: pointer;
    }
    .toolbar .split {
      display: inline-flex;
      gap: 0.125rem;
      align-items: center;
    }
    .toolbar select,
    .toolbar input {
      font: inherit;
      padding: 0.25rem;
      min-inline-size: 0;
      max-inline-size: 10rem;
    }
    .toolbar .message {
      color: var(--war-color-error, CanvasText);
      font-size: 0.85em;
    }
    .toolbar button[aria-pressed='true'] {
      background: var(--war-color-primary, Highlight);
      color: var(--war-color-on-primary, HighlightText);
    }
    .toolbar button[aria-pressed='mixed'] {
      border-style: dashed;
    }
    .toolbar button:focus-visible {
      outline: var(--war-focus-ring-width, 2px) solid
        var(--war-color-focus-ring, Highlight);
    }
    .surface {
      min-block-size: var(--war-rich-text-min-height, 6rem);
      max-block-size: var(--war-rich-text-max-height, none);
      overflow: auto;
      padding: var(--war-rich-text-padding, 0.75rem);
      outline: none;
      white-space: pre-wrap;
      word-break: break-word;
      position: relative;
    }
    .surface:focus-visible {
      outline: var(--war-focus-ring-width, 2px) solid
        var(--war-color-focus-ring, Highlight);
      outline-offset: -2px;
    }
    .surface > :first-child {
      margin-block-start: 0;
    }
    .surface > :last-child {
      margin-block-end: 0;
    }
    .surface.empty::before {
      content: attr(data-placeholder);
      position: absolute;
      color: var(
        --war-rich-text-placeholder,
        var(--war-color-on-surface-muted, GrayText)
      );
      pointer-events: none;
    }
    .surface blockquote {
      margin-inline: 0;
      padding-inline-start: 0.75rem;
      border-inline-start: 3px solid
        var(--war-rich-text-border, var(--war-color-border, ButtonBorder));
    }
    .surface pre {
      font-family: var(--war-font-family-mono, monospace);
      background: var(
        --war-rich-text-code-surface,
        var(--war-color-surface-variant, transparent)
      );
      padding: 0.5rem;
      border-radius: 4px;
      overflow: auto;
    }
    .surface mark {
      background: var(--war-rich-text-mark, var(--war-color-warning, Mark));
      color: inherit;
    }
    .surface sub,
    .surface sup {
      line-height: 0;
    }
    .surface code {
      font-family: var(--war-font-family-mono, monospace);
    }
    .surface [data-atom] {
      display: inline-block;
      padding: 0 0.25em;
      border-radius: 3px;
      background: var(
        --war-rich-text-atom-surface,
        var(--war-color-surface-variant, transparent)
      );
      user-select: all;
    }
    .surface [data-selected] {
      outline: 2px solid var(--war-color-focus-ring, Highlight);
    }
    .surface hr[data-gap],
    .surface [data-gap] {
      border: 0;
      border-block-start: 2px solid var(--war-color-focus-ring, Highlight);
    }
    .sr-only {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  `,
  forcedColors,
  reducedMotion,
];
