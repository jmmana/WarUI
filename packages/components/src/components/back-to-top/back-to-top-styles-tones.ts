import { css } from 'lit';
import { toneStyles } from '../../base/variants.js';

/** Tone, state and tooltip rules of the back-to-top button. */
export const backToTopStylesTones = css`
      :host([data-visual-state='hovered']) [part='base'] { filter: brightness(1.08); }
      :host([data-visual-state='focused']) [part='base'] { outline: 3px solid var(--war-back-to-top-focus-ring, Highlight); outline-offset: 3px; }
      :host([data-visual-state='disabled']) [part='base'] { cursor: not-allowed; opacity: 0.55; }
      :host([data-visual-state='loading']) [part='base'] { cursor: progress; }
      :host([data-visual-state='empty']) [part='empty'] { display: block; }
      ${toneStyles('back-to-top')}
      [part='base'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        position: relative;
        inset-block-start: calc(-1 * var(--war-back-to-top-lift, 0px));
        inline-size: var(--war-back-to-top-box);
        block-size: var(--war-back-to-top-box);
        min-inline-size: 2.75rem;
        min-block-size: 2.75rem;
        padding: 0;
        border: var(--war-border-width) solid

        inset-block-start: 0;
        inline-size: var(--war-back-to-top-box, var(--war-back-to-top-computed-box, var(--war-control-block-size)));
        block-size: var(--war-back-to-top-box, var(--war-back-to-top-computed-box, var(--war-control-block-size)));
        min-inline-size: var(--war-back-to-top-min-target, 2.75rem);
        min-block-size: var(--war-back-to-top-min-target, 2.75rem);
        padding: var(--war-back-to-top-padding, 0);
        border: var(--war-border-width, 1px) solid
          var(--war-back-to-top-border, var(--war-back-to-top-stroke));
        border-radius: var(--war-back-to-top-radius, 50%);
        background: var(
          --war-back-to-top-background,
          var(--war-back-to-top-fill)
        );
        color: var(--war-back-to-top-foreground, var(--war-back-to-top-text));
        font-family: var(--war-back-to-top-font-family, inherit);
        font-size: var(--war-back-to-top-font-size, inherit);
        font-weight: var(--war-back-to-top-font-weight, inherit);
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition:
          opacity var(--war-back-to-top-duration, var(--war-duration-fast)),
          translate var(--war-back-to-top-duration, var(--war-duration-fast)),
          scale var(--war-back-to-top-duration, var(--war-duration-fast)),
          visibility 0s linear
            var(--war-back-to-top-duration, var(--war-duration-fast));
      }
      [part='base']:focus-visible,
      [part='confirm']:focus-visible,
      [part='cancel']:focus-visible,
      [part='previous-section']:focus-visible,
      [part='next-section']:focus-visible {
        outline: 3px solid Highlight;
        outline-offset: 3px;
      }
      [part='content'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        max-inline-size: 100%;
      }
      [part='badge'] {
        position: absolute;
        inset-block-start: -0.25em;
        inset-inline-end: -0.25em;
        min-inline-size: 1.25em;
        padding-inline: 0.25em;
        border-radius: var(--war-radius-full);
        background: var(--war-back-to-top-badge-background, var(--war-color-danger));
        color: var(--war-back-to-top-badge-foreground, var(--war-color-on-danger));
        font-size: 0.7em;
        line-height: 1.25;
        font-variant-numeric: tabular-nums;
      }
      [part='spinner'] {
        inline-size: 1em;
        block-size: 1em;
        border: 2px solid currentColor;
        border-inline-end-width: 0;
        border-radius: var(--war-radius-full);
        animation: war-back-to-top-spin 700ms linear infinite;
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-end: calc(100% + var(--war-space-xs));
        inset-inline-end: 0;
        max-inline-size: min(24rem, 80vw);
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-back-to-top-tooltip-radius, var(--war-radius-sm));
        font-family: var(--war-back-to-top-font-family, inherit);
        font-weight: var(--war-back-to-top-font-weight, inherit);
        font-size: var(--war-back-to-top-font-size, var(--war-font-size-sm));
        background: var(--war-back-to-top-tooltip-background, var(--war-color-inverse-surface));
        color: var(--war-back-to-top-tooltip-foreground, var(--war-color-inverse-on-surface));
        font-size: var(--war-font-size-sm);
        white-space: normal;
      }
      [part='section-controls'] {
        display: flex;
        gap: var(--war-space-xs);
        justify-content: center;
      }
      [part='section-controls'][hidden] {
        display: none;
      }
      [part='section-controls'] button,
      [part='confirmation'] button {
        font: inherit;
      }
      [part='confirmation'] {
        position: absolute;
        inset-block-end: calc(100% + var(--war-space-xs));
        inset-inline-end: 0;
        display: grid;
        gap: var(--war-space-xs);
        min-inline-size: 12rem;
        padding: var(--war-space-sm);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-back-to-top-surface, var(--war-color-surface));
        color: var(--war-back-to-top-on-surface, var(--war-color-on-surface));
      }
      @keyframes war-back-to-top-spin {
        to { transform: rotate(1turn); }
      }
      :host([motion='reduce']) [part='base'],
      :host([motion='reduce']) .bar,
      :host([motion='reduce']) [part='label'] {
        transition: none;
      }
      :host([motion='reduce'])[transition]:not([data-state='shown'])
        [part='base'] {
        translate: none;
        scale: none;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) [part='spinner'] { animation: none; }
      }
      :host([motion='reduce']) [part='spinner'] { animation: none; }
      [part='base']::after {
        content: '';
        position: absolute;
        inset-inline-start: 50%;
        inset-block-start: 50%;
        inline-size: max(100%, 2.75rem);
        block-size: max(100%, 2.75rem);
        translate: -50% -50%;
      }
      :host([dir='rtl']) [part='base']::after,
      :host([data-direction='rtl']) [part='base']::after,
      :host(:dir(rtl)) [part='base']::after {
        translate: 50% -50%;
      }
      :host([show-label]) [part='base'],
      :host([expand-on-hover]) [part='base'] {
        inline-size: auto;
        min-inline-size: var(--war-back-to-top-box, var(--war-back-to-top-computed-box, var(--war-control-block-size)));
        border-radius: var(--war-back-to-top-radius, var(--war-radius-full));
        padding-inline: calc(var(--war-back-to-top-box, var(--war-back-to-top-computed-box, var(--war-control-block-size))) * 0.28);
      }
      :host([show-label][shape='rounded']) [part='base'],
      :host([expand-on-hover][shape='rounded']) [part='base'] {
        border-radius: var(--war-back-to-top-radius, var(--war-radius-md));
      }
      :host([show-label][shape='square']) [part='base'],
      :host([expand-on-hover][shape='square']) [part='base'] {
        border-radius: var(--war-back-to-top-radius, 0);
      }
`;
