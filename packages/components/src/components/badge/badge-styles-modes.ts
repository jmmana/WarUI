import { css, unsafeCSS } from 'lit';
import { renderForcedRules } from './badge-css-rules.js';

/** Motion, placement and forced-colour rules of the badge. */
export const badgeStylesModes = css`
      :host([ribbon$='start']:not([ribbon-style='corner'])) [part='base'] {
        border-start-start-radius: 0;
        border-end-start-radius: 0;
      }
      :host([ribbon$='end']:not([ribbon-style='corner'])) [part='base'] {
        border-start-end-radius: 0;
        border-end-end-radius: 0;
      }
      :host([ribbon='top-start'][ribbon-style='corner']) [part='base'] {
        border-start-start-radius: 0;
        border-start-end-radius: 0;
        border-end-start-radius: 0;
        border-end-end-radius: var(--war-radius-md);
      }
      :host([ribbon='top-end'][ribbon-style='corner']) [part='base'] {
        border-start-start-radius: 0;
        border-start-end-radius: 0;
        border-end-end-radius: 0;
        border-end-start-radius: var(--war-radius-md);
      }
      :host([ribbon='bottom-start'][ribbon-style='corner']) [part='base'] {
        border-start-start-radius: 0;
        border-end-start-radius: 0;
        border-end-end-radius: 0;
        border-start-end-radius: var(--war-radius-md);
      }
      :host([ribbon='bottom-end'][ribbon-style='corner']) [part='base'] {
        border-start-end-radius: 0;
        border-end-end-radius: 0;
        border-end-start-radius: 0;
        border-start-start-radius: var(--war-radius-md);
      }
      :host(
        [placement]:not([ribbon]):not([fixed]):not([standalone]):not([inline])
      ),
      :host([fixed]:not([ribbon]):not([standalone]):not([inline])) {
        position: absolute;
        z-index: var(--war-badge-z-index, var(--war-z-base));
      }
      :host(
        [placement][host='interactive']:not([ribbon]):not([fixed]):not(
            [standalone]
          ):not([inline])
      ) {
        pointer-events: none;
      }
      :host(
        [placement^='top']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-block-start: calc(
          var(--war-badge-edge-y) + var(--war-badge-offset-y, 0px) +
            var(--war-badge-stack)
        );
      }
      :host(
        [placement^='bottom']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-block-end: calc(
          var(--war-badge-edge-y) + var(--war-badge-offset-y, 0px) +
            var(--war-badge-stack)
        );
      }
      :host(
        [placement$='start']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-inline-start: calc(
          var(--war-badge-edge-x) + var(--war-badge-offset-x, 0px)
        );
      }
      :host(
        [placement$='end']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-inline-end: calc(
          var(--war-badge-edge-x) + var(--war-badge-offset-x, 0px)
        );
      }
      :host([fixed]:not([ribbon]):not([standalone]):not([inline])) {
        position: fixed;
        --war-badge-safe-inline: max(
          env(safe-area-inset-left, 0px),
          env(safe-area-inset-right, 0px)
        );
      }
      :host([fixed^='top']:not([ribbon]):not([standalone]):not([inline])) {
        inset-block-start: calc(
          var(--war-space-md) + env(safe-area-inset-top, 0px) +
            var(--war-badge-offset-y, 0px)
        );
      }
      :host([fixed^='bottom']:not([ribbon]):not([standalone]):not([inline])) {
        inset-block-end: calc(
          var(--war-space-md) + env(safe-area-inset-bottom, 0px) +
            var(--war-badge-offset-y, 0px)
        );
      }
      :host([fixed$='start']:not([ribbon]):not([standalone]):not([inline])) {
        inset-inline-start: calc(
          var(--war-space-md) + var(--war-badge-safe-inline) +
            var(--war-badge-offset-x, 0px)
        );
      }
      :host([fixed$='end']:not([ribbon]):not([standalone]):not([inline])) {
        inset-inline-end: calc(
          var(--war-space-md) + var(--war-badge-safe-inline) +
            var(--war-badge-offset-x, 0px)
        );
      }
      :host([standalone]) {
        position: static;
        margin-inline: var(--war-space-xs);
        vertical-align: baseline;
      }
      :host([inline]) {
        position: static;
        flex: 0 1 auto;
        min-inline-size: 0;
        margin-inline-start: var(--war-space-sm);
      }
      :host([dismissed]),
      :host([data-empty]) {
        display: none;
      }
      :host([column]) {
        justify-content: flex-end;
        inline-size: calc(
          var(--war-badge-box) + var(--war-badge-column-size, 1) * 1ch +
            var(--war-space-sm) * 2
        );
      }
      [part='base'][data-interactive] {
        pointer-events: auto;
      }
      [part='control'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: inherit;
        min-inline-size: 0;
        max-inline-size: 100%;
        margin: 0;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-decoration: none;
        cursor: pointer;
      }
      [part='control']:disabled,
      [part='control'][aria-disabled='true'] {
        cursor: not-allowed;
      }
      [part='base'][data-disabled] {
        opacity: 0.6;
      }
      [part='dismiss'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        margin: 0;
        margin-inline-end: calc(var(--war-space-xs) * -1);
        padding: 0;
        inline-size: 1.25em;
        block-size: 1.25em;
        border: 0;
        border-radius: var(--war-radius-full);
        background: none;
        color: inherit;
        font: inherit;
        line-height: 1;
        cursor: pointer;
      }
      [part='dismiss']:disabled {
        cursor: not-allowed;
      }
      @media (hover: hover) {
        [part='base'][data-clickable]:hover {
          --war-badge-state-shadow: inset 0 0 0 100vmax
            color-mix(in srgb, currentcolor 14%, transparent);
        }
        [part='dismiss']:not(:disabled):hover {
          background: color-mix(in srgb, currentcolor 20%, transparent);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) [part='base'][data-pulse]::after {
          animation: none;
          box-shadow: 0 0 0 var(--war-border-width) var(--war-badge-stroke);
        }
      }
      :host([motion='reduce']) [part='base'][data-pulse]::after {
        animation: none;
        box-shadow: 0 0 0 var(--war-border-width) var(--war-badge-stroke);
      }
      @media print {
        [part='base'] {
          box-shadow: none;
          print-color-adjust: exact;
        }
        [part='base'][data-bordered] {
          box-shadow: var(--war-badge-ring-shadow);
        }
        [part='base'][data-pulse]::after {
          animation: none;
        }
      }
      @media (forced-colors: active) {
        ${unsafeCSS(renderForcedRules(''))}
      }
      ${unsafeCSS(renderForcedRules(':host([forced-preview]) '))}
`;
