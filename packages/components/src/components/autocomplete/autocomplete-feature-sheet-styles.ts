import { css } from 'lit';

/**
 * Styles of the sheet and fullscreen presentations, adopted when the sheet header
 * first renders. The placement and width rules are repeated after them because
 * they must keep winning over the sheet rules, as in the component stylesheet.
 */
export const AUTOCOMPLETE_SHEET_STYLES = css`
      @layer war.components {
        :host([data-presentation='sheet']) [part='listbox'] {
          position: fixed;
          inset-inline: 0;
          inset-block-start: auto;
          inset-block-end: var(--war-keyboard-inset, 0px);
          margin: 0;
          translate: none;
          max-block-size: min(
            60vh,
            calc(100dvh - var(--war-keyboard-inset, 0px))
          );
          border-end-start-radius: 0;
          border-end-end-radius: 0;
        }
        :host([data-presentation='sheet']) [part='listbox'],
        :host([data-presentation='fullscreen']) [part='listbox'] {
          overscroll-behavior: contain;
          touch-action: pan-y;
        }
        :host([data-presentation='sheet']) [part='listbox'] {
          block-size: var(--war-sheet-height, auto);
          max-block-size: min(
            var(--war-sheet-height, 60vh),
            calc(100dvh - var(--war-keyboard-inset, 0px))
          );
        }
        :host([data-presentation='sheet']:not([data-no-safe-area]))
          [part='listbox'],
        :host([data-presentation='fullscreen']:not([data-no-safe-area]))
          [part='listbox'] {
          padding-block-end: var(
            --war-ac-safe-bottom,
            env(safe-area-inset-bottom, 0px)
          );
        }
        :host([data-presentation='fullscreen']:not([data-no-safe-area]))
          [part='listbox'] {
          padding-block-start: var(
            --war-ac-safe-top,
            env(safe-area-inset-top, 0px)
          );
        }
        [part='sheet-header'] {
          display: flex;
          align-items: center;
          gap: var(--war-space-sm);
          padding: var(--war-space-sm);
          position: sticky;
          inset-block-start: 0;
          background: var(--war-color-surface);
        }
        [part='sheet-title'] {
          flex: 1;
          font-weight: var(--war-font-weight-semibold, 600);
        }
        [part='sheet-close'],
        [part='sheet-done'] {
          min-inline-size: var(--war-ac-touch-target, 44px);
          min-block-size: var(--war-ac-touch-target, 44px);
          background: transparent;
          border: 0;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        [part='sheet-handle'] {
          inline-size: 2.5rem;
          block-size: 0.25rem;
          margin: var(--war-space-xs) auto 0;
          border-radius: var(--war-radius-full, 999px);
          background: var(--war-color-border);
        }
        :host([data-presentation='sheet'][data-sheet-animation='slide'])
          [part='listbox']:not([hidden]) {
          animation: war-ac-sheet-slide var(--war-sheet-duration, 250ms)
            ease-out;
        }
        :host([data-presentation='sheet'][data-sheet-animation='fade'])
          [part='listbox']:not([hidden]),
        :host([data-presentation='fullscreen'][data-sheet-animation='fade'])
          [part='listbox']:not([hidden]) {
          animation: war-ac-fade var(--war-sheet-duration, 250ms) ease-out;
        }
        @keyframes war-ac-sheet-slide {
          from {
            transform: translateY(100%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          :host([data-respect-motion]) [part='listbox'] {
            animation: none !important;
          }
        }
        :host([data-presentation='fullscreen']) [part='listbox'] {
          position: fixed;
          inset: 0;
          inset-block-end: var(--war-keyboard-inset, 0px);
          margin: 0;
          translate: none;
          max-block-size: none;
          border-radius: 0;
        }
        :host([popup-placement='top']) [part='listbox'] {
          inset-block-end: 100%;
          margin-block-start: 0;
          margin-block-end: var(--war-autocomplete-gap, var(--war-space-xs));
        }
        :host([list-width='auto']) [part='listbox'] {
          inset-inline-end: auto;
          min-inline-size: max-content;
        }
        :host([list-width='min']) [part='listbox'] {
          inset-inline-end: auto;
          min-inline-size: 100%;
          inline-size: max-content;
        }
      }
`;
