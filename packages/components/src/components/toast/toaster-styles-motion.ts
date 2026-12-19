import { css } from 'lit';

/** Estilos de posicionamiento, RTL, animaciones, temas y movimiento reducido de `WarToaster`. */
export const TOASTER_MOTION_STYLES = css`
        :host([data-full-width]) {
          inline-size: calc(
            100vw - 2 *
              var(
                --war-toaster-offset-inline,
                var(--war-toaster-offset, var(--war-space-md))
              )
          );
          inset-inline: var(--_inline) auto;
        }
        :host([position^='top']) [part~='toast'] {
          --_y: -0.5rem;
        }
        :host([position$='end']) [part~='toast'] {
          --_x: 100%;
          --_y: 0px;
        }
        :host([position$='start']) [part~='toast'] {
          --_x: -100%;
          --_y: 0px;
        }
        :host([position$='end']) [part~='toast']:dir(rtl) {
          --_x: -100%;
        }
        :host([position$='start']) [part~='toast']:dir(rtl) {
          --_x: 100%;
        }
        :host([theme-transition]) [part~='toast'] {
          transition:
            opacity var(--war-toast-duration-enter, 150ms)
              var(--war-toast-easing-enter, ease),
            translate var(--war-toast-duration-enter, 150ms)
              var(--war-toast-easing-enter, ease),
            scale var(--war-toast-duration-enter, 150ms)
              var(--war-toast-easing-enter, ease),
            background-color var(--war-toast-duration-theme, 200ms) ease,
            color var(--war-toast-duration-theme, 200ms) ease,
            border-color var(--war-toast-duration-theme, 200ms) ease;
        }
        :host([transition='fade']) [part~='toast'],
        :host([transition='scale']) [part~='toast'],
        :host([transition='none']) [part~='toast'] {
          --_x: 0px;
          --_y: 0px;
        }
        :host([transition='scale']) [part~='toast'] {
          --_scale: 0.8;
        }
        [data-state='exiting'] {
          opacity: 0;
          translate: var(--_x) var(--_y);
          scale: var(--_scale);
          transition-duration: var(--war-toast-duration-exit, 150ms);
          transition-timing-function: var(--war-toast-easing-exit, ease);
        }
        :host([exit-transition='fade']) [data-state='exiting'] {
          translate: none;
          scale: 1;
        }
        :host([exit-transition='scale']) [data-state='exiting'] {
          translate: none;
          scale: 0.8;
        }
        @starting-style {
          [part~='toast'] {
            opacity: 0;
            translate: var(--_x) var(--_y);
            scale: var(--_scale);
          }
        }
        [data-state='entering'],
        [data-state='exiting'] {
          will-change: var(--war-toast-will-change, transform, opacity);
        }
        :host([show-layers]) [data-state='entering'],
        :host([show-layers]) [data-state='exiting'] {
          outline: 1px dashed var(--war-color-focus);
        }
        :host([data-custom-transition]) [part~='toast'] {
          transition: none;
          --_x: 0px;
          --_y: 0px;
        }
        :host([data-custom-transition]) [data-state='exiting'] {
          opacity: 1;
        }
        :host([transition='none']) [part~='toast'],
        :host([motion='reduce']) [part~='toast'] {
          transition: none;
        }
        :host([swipe]) [part~='toast'] {
          touch-action: none;
        }
        [part~='toast'][data-swiping] {
          transition: none;
        }
        :focus-visible {
          outline: 2px solid
            var(--war-toast-focus-ring-color, var(--war-color-focus));
          outline-offset: 2px;
        }
        @media (forced-colors: active) {
          [part~='toast'] {
            border: 2px solid CanvasText;
          }
        }
        [part='icon'] {
          color: var(--tone);
        }
        [data-type='loading'] [part='icon'] {
          display: inline-block;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          to {
            rotate: 360deg;
          }
        }
        .body {
          flex: 1;
          min-inline-size: 0;
          overflow-wrap: anywhere;
        }
        [part='description'] {
          font-size: var(
            --war-toast-description-font-size,
            var(--war-font-size-sm)
          );
        }
        .severity {
          font-weight: bold;
          margin-inline-end: 0.25em;
        }
        button,
        a[part='action'] {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          padding-inline: var(--war-space-sm);
          box-sizing: border-box;
          font: inherit;
          color: inherit;
          background: transparent;
          border: var(--war-border-width) solid currentColor;
          border-radius: var(--war-radius-md);
          cursor: pointer;
          min-block-size: 1.75rem;
          min-inline-size: 1.75rem;
        }
        [part='close'] {
          border-color: transparent;
        }
        :host([swipe])
          [data-close='hover']:not(:hover, :focus-within)
          [part='close'] {
          opacity: 1;
        }
        @media (pointer: coarse) {
          button,
          a[part='action'] {
            min-block-size: var(--war-toast-touch-target, 2.75rem);
            min-inline-size: var(--war-toast-touch-target, 2.75rem);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion='full'])) [part~='toast'],
          :host(:not([motion='full'])) [data-type='loading'] [part='icon'] {
            transition: none;
            animation: none;
          }
        }
`;
