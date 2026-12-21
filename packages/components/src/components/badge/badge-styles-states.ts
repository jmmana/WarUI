import { css, unsafeCSS } from 'lit';
import { renderToneRules } from './badge-css-rules.js';

/** Tone, custom colour and state rules of the badge. */
export const badgeStylesStates = css`
      [part='base'][data-loading] {
        cursor: progress;
      }
      :host([data-war-theme='high-contrast']) {
        --war-badge-border-width: calc(var(--war-border-width) * 2);
        --war-focus-ring-width: calc(var(--war-focus-width) * 2);
      }
      :host([data-war-theme='high-contrast']) [part='base'] {
        border-color: var(--war-badge-border, var(--war-color-border));
      }
      :host([data-war-theme='high-contrast'])
        [part='base'][data-variant='danger']:not([data-custom]),
      :host([data-war-theme='high-contrast'])
        [part='base'][data-variant='warning']:not([data-custom]) {
        background-image: repeating-linear-gradient(
          135deg,
          transparent 0 0.25rem,
          color-mix(in srgb, var(--war-badge-text) 35%, transparent) 0.25rem
            0.375rem
        );
      }
      [part='base'][data-custom-size] {
        --war-badge-box: var(--war-badge-custom-size);
        --war-badge-font: max(
          0.625rem,
          calc(var(--war-badge-custom-size) * 0.55)
        );
      }
      [part='status'],
      [part='icon'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
      }
      [part='icon'][hidden] {
        display: none;
      }
      [part='label'] {
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      [part='description'][hidden] {
        display: none;
      }
      .sr-only,
      [part='announcer'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='description'][data-visible] {
        margin-inline-start: var(--war-space-xs);
        font-weight: var(--war-font-weight-normal, normal);
      }
      [part='base'][tabindex] {
        cursor: default;
      }
      :host([touch-targets]) [part='base'][tabindex] {
        min-block-size: var(--war-badge-touch-size, 2.75rem);
        min-inline-size: var(--war-badge-touch-size, 2.75rem);
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-start: 0;
        z-index: var(--war-badge-z-index, var(--war-z-base));
        padding-block-start: var(--war-space-xs);
        inline-size: max-content;
        max-inline-size: min(20rem, 90vw);
        font-weight: var(--war-font-weight-normal, normal);
        white-space: normal;
        overflow-wrap: anywhere;
        text-align: start;
      }
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='tooltip-content'] {
        display: block;
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
        line-height: var(--war-line-height-normal);
        overflow-wrap: anywhere;
        box-shadow: var(--war-elevation-md);
      }
      ${unsafeCSS(renderToneRules())}
      [part='base'][data-custom='gradient'],
      [part='base'][data-custom='solid'][data-appearance='filled'] {
        --war-badge-custom-fill: var(--war-badge-custom-value);
        --war-badge-text: var(
          --war-badge-custom-foreground,
          var(--war-color-on-primary)
        );
        --war-badge-stroke: transparent;
      }
      [part='base'][data-custom='solid'][data-appearance='soft'] {
        --war-badge-custom-fill: color-mix(
          in srgb,
          var(--war-badge-custom-value) 18%,
          var(--war-color-surface)
        );
        --war-badge-text: var(
          --war-badge-custom-foreground,
          var(--war-color-on-surface)
        );
        --war-badge-stroke: transparent;
      }
      [part='base'][data-custom='solid'][data-appearance='outlined'] {
        --war-badge-text: var(
          --war-badge-custom-foreground,
          var(--war-badge-custom-value)
        );
        --war-badge-stroke: var(--war-badge-custom-value);
      }
      [part='base'][data-ring] {
        --war-badge-ring-shadow: 0 0 0
          var(--war-badge-ring-width, calc(var(--war-border-width) * 2))
          var(
            --war-badge-ring-custom,
            var(--war-badge-ring-color, var(--war-color-surface))
          );
      }
      [part='base'][data-elevation='1'] {
        --war-badge-elevation-shadow: var(--war-elevation-sm);
      }
      [part='base'][data-elevation='2'] {
        --war-badge-elevation-shadow: var(--war-elevation-md);
      }
      [part='base'][data-pulse]::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        animation: war-badge-pulse
          var(--war-badge-pulse-duration, calc(var(--war-duration-slow) * 4))
          var(--war-easing-enter) var(--war-badge-pulse-count, 3);
      }
      @keyframes war-badge-pulse {
        from {
          box-shadow: 0 0 0 0
            color-mix(in srgb, var(--war-badge-stroke) 70%, transparent);
        }
        to {
          box-shadow: 0 0 0 var(--war-space-sm)
            color-mix(in srgb, var(--war-badge-stroke) 0%, transparent);
        }
      }
      :host([ribbon]) {
        position: absolute;
        z-index: var(--war-z-base);
      }
      :host([ribbon^='top']) {
        inset-block-start: var(--war-badge-ribbon-offset, var(--war-space-md));
      }
      :host([ribbon^='bottom']) {
        inset-block-end: var(--war-badge-ribbon-offset, var(--war-space-md));
      }
      :host([ribbon$='start']) {
        inset-inline-start: calc(var(--war-space-xs) * -1);
      }
      :host([ribbon$='end']) {
        inset-inline-end: calc(var(--war-space-xs) * -1);
      }
      :host([ribbon][ribbon-style='corner']) {
        inset-inline: 0;
        inset-inline-end: auto;
        inset-block: 0;
        inset-block-end: auto;
      }
      :host([ribbon][ribbon-style='corner'][ribbon^='bottom']) {
        inset-block: auto 0;
      }
      :host([ribbon][ribbon-style='corner'][ribbon$='end']) {
        inset-inline: auto 0;
      }
      :host([ribbon]) [part='base'] {
        border-radius: var(--war-radius-sm);
      }
`;
