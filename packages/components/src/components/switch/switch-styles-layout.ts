import { css } from 'lit';

/** Styles (layout) for WarSwitch. */
export const SWITCH_LAYOUT_STYLES = css`
      :host([data-hover]) [part='track'] {
        filter: brightness(0.95);
      }
      :host([data-pressed]) [part='thumb'] {
        transform: scale(0.92);
      }
      :host([data-holding]) [part='track'] {
        outline: 2px solid var(--war-switch-fill);
        outline-offset: 2px;
        transition: outline-color var(--war-switch-hold, 600ms);
      }
      :host([data-pending]) {
        opacity: 0.7;
      }
      [part='base'] {
        min-block-size: var(--war-switch-touch-target, 0);
        min-inline-size: var(--war-switch-touch-target, 0);
        touch-action: pan-y;
      }
      :host {
        display: inline-block;
        --war-switch-fill: var(--war-color-primary);
        --war-switch-text: var(--war-color-on-primary);
        --war-switch-height: 1.5rem;
      }
      :host([size='sm']) {
        --war-switch-height: 1.125rem;
      }
      :host([size='lg']) {
        --war-switch-height: 1.875rem;
      }
      :host([density='compact']) {
        --war-switch-height: 1.125rem;
      }
      :host([density='spacious']) {
        --war-switch-height: 2.25rem;
      }
      :host([shape='square']) [part='track'],
      :host([shape='square']) [part='thumb'] {
        border-radius: 0;
      }
      :host([shape='rounded']) [part='track'] {
        border-radius: 6px;
      }
      :host([shape='rounded']) [part='thumb'] {
        border-radius: 4px;
      }
      :host([animation='none']) {
        --war-switch-duration: 0;
      }
      :host([animation='fade']) [part='thumb'] {
        transition: opacity calc(var(--war-switch-duration, 120) * 1ms);
      }
      :host([label-position='start']) [part='base'] {
        flex-direction: row-reverse;
      }
      :host([label-position='top']) [part='base'] {
        flex-direction: column-reverse;
        align-items: flex-start;
      }
      :host([label-position='bottom']) [part='base'] {
        flex-direction: column;
        align-items: flex-start;
      }
      [part='track-label'] {
        position: absolute;
        inset-block: 0;
        display: flex;
        align-items: center;
        padding-inline: 0.35em;
        font-size: calc(var(--war-switch-height) * 0.45);
        pointer-events: none;
      }
      [part='track-label'].on {
        inset-inline-start: 0;
      }
      [part='track-label'].off {
        inset-inline-end: 0;
      }
      [part='track'].labelled {
        inline-size: calc(var(--war-switch-height) * 2.8);
      }
      [part='spinner'] {
        inline-size: 1em;
        block-size: 1em;
        border: 2px solid currentColor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: war-switch-spin 700ms linear infinite;
      }
      @keyframes war-switch-spin {
        to {
          transform: rotate(360deg);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='spinner'] {
          animation-duration: 2s;
        }
      }
      [part='print'] {
        display: none;
      }
      @media print {
        [part='print'] {
          display: inline;
          margin-inline-start: 0.5em;
          font-weight: 600;
        }
        [part='track'] {
          border-color: CanvasText;
          print-color-adjust: exact;
        }
      }
      :host([variant='cell']) {
        display: inline-flex;
        justify-content: center;
        inline-size: 100%;
      }
      :host([variant='cell']) [part='label'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      :host([variant='row']) {
        display: block;
      }
      :host([variant='row']) [part='base'] {
        inline-size: 100%;
        justify-content: space-between;
        flex-direction: row-reverse;
        padding: var(--war-space-sm);
        border-bottom: var(--war-border-width) solid var(--war-color-border);
      }
      [part='segments'] {
        display: inline-flex;
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: 6px;
        overflow: hidden;
      }
      [part='segment'] {
        padding: 0.25em 0.75em;
      }
      [part='segment'][data-active] {
        background: var(--war-switch-track-on, var(--war-switch-fill));
        color: var(--war-switch-text);
      }
      [part='description'],
      [part='help'] {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      :host([data-filtered-out]) {
        display: none;
      }
      [part='legend'] {
        display: block;
        font-weight: 600;
      }
      [part='modified'],
      [part='lock'] {
        font-size: var(--war-font-size-sm);
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-sm);
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      [part='track'] {
        position: relative;
        flex: none;
        inline-size: calc(var(--war-switch-height) * 1.8);
        block-size: var(--war-switch-height);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: 999px;
        background: var(--war-switch-track-off, var(--war-color-surface));
        transition: background calc(var(--war-switch-duration, 120) * 1ms);
      }
      [part='thumb'] {
        position: absolute;
        inset-block: 2px;
        inset-inline-start: 2px;
        aspect-ratio: 1;
        border-radius: 50%;
        background: var(--war-switch-thumb, var(--war-color-border));
        transition: inset-inline-start calc(var(--war-switch-duration, 120) * 1ms);
        display: grid;
        place-items: center;
        font-size: calc(var(--war-switch-height) * 0.6);
        line-height: 1;
        overflow: hidden;
      }
      [aria-checked='true'] [part='track'] {
        background: var(--war-switch-track-on, var(--war-switch-fill));
        border-color: var(--war-switch-fill);
      }
      [aria-checked='true'] [part='thumb'] {
        inset-inline-start: calc(100% - var(--war-switch-height) + 2px);
        background: var(--war-switch-thumb, var(--war-switch-text));
      }
      [aria-checked='mixed'] [part='thumb'] {
        inset-inline-start: calc(50% - (var(--war-switch-height) - 4px) / 2);
        border-radius: 2px;
      }
      :host([readonly]) [part='track'] {
        border-style: dashed;
      }
      :host([readonly]) [part='base'] {
        cursor: default;
      }
      :host([disabled]) [part='base'],
      [part='base']:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      :host([invalid]) [part='track'],
      [part='base'][aria-invalid='true'] [part='track'] {
        border-color: var(--war-color-danger);
      }
      [part='error'] {
        color: var(--war-color-danger);
        font-size: var(--war-font-size-sm);
      }
      [part='reason'] {
        font-size: var(--war-font-size-sm);
      }
      [part='prompt'] {
        display: flex;
        gap: var(--war-space-sm);
        align-items: center;
        margin-block-start: var(--war-space-xs);
      }
`;
