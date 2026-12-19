import { css } from 'lit';

/** Estilos del host, región de toasts, tarjetas base y encabezados de `WarToaster`. */
export const TOASTER_REGION_STYLES = css`
        :host {
          --_block: calc(
            var(
                --war-toaster-offset-block,
                var(--war-toaster-offset, var(--war-space-md))
              ) +
              var(
                --war-toaster-safe-area-block,
                env(safe-area-inset-bottom, 0px)
              )
          );
          --_inline: var(
            --war-toaster-offset-inline,
            var(--war-toaster-offset, var(--war-space-md))
          );
          position: fixed;
          z-index: var(--war-toaster-z-index, 1100);
          inset-block-end: var(--_block);
          inset-inline-end: var(--_inline);
          inline-size: min(24rem, calc(100vw - 2 * var(--war-space-md)));
          pointer-events: none;
        }
        :host([position^='top']) {
          --_block: calc(
            var(
                --war-toaster-offset-block,
                var(--war-toaster-offset, var(--war-space-md))
              ) +
              var(--war-toaster-safe-area-block, env(safe-area-inset-top, 0px))
          );
          inset-block: var(--_block) auto;
        }
        :host([position^='middle']) {
          inset-block: 50% auto;
          translate: 0 -50%;
        }
        :host([position$='start']) {
          inset-inline: var(--_inline) auto;
        }
        :host([position$='center']) {
          inset-inline: 0;
          margin-inline: auto;
        }
        :host([contained]) {
          position: absolute;
          inline-size: min(24rem, calc(100% - 2 * var(--war-space-md)));
        }
        :host(:popover-open) {
          position: fixed;
          inset: auto;
          inset-block-end: var(--_block);
          inset-inline-end: var(--_inline);
          margin: 0;
          padding: 0;
          border: 0;
          background: transparent;
          overflow: visible;
        }
        [part='region'] {
          display: flex;
          flex-direction: column;
          gap: var(--war-toaster-gap, var(--war-space-sm));
        }
        :host([collapsed]) [part='region']:not(:hover, :focus-within) {
          display: grid;
          gap: 0;
        }
        :host([collapsed])
          [part='region']:not(:hover, :focus-within)
          [part~='toast'] {
          grid-area: 1 / 1;
          translate: 0 calc(var(--depth) * -0.6rem);
          scale: calc(1 - var(--depth) * 0.05) 1;
          z-index: calc(10 - var(--depth));
        }
        :host([click-through]) [part~='toast'] {
          pointer-events: none;
        }
        :host([click-through]) :is(button, input) {
          pointer-events: auto;
        }
        .live {
          position: absolute;
          inline-size: 1px;
          block-size: 1px;
          overflow: hidden;
          clip-path: inset(50%);
          white-space: nowrap;
        }
        [data-headless] {
          background: none;
          border: 0;
          padding: 0;
          box-shadow: none;
          display: block;
        }
        [part='header'],
        [part='footer'] {
          font-size: var(--war-font-size-sm);
        }
        .actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: var(--war-space-sm);
        }
        :host([action-layout='stacked']) .actions {
          flex-direction: column;
          align-items: stretch;
        }
        [data-variant='primary'] {
          background: var(--war-color-on-surface);
          color: var(--war-color-surface);
        }
        [data-variant='secondary'] {
          border-color: transparent;
          text-decoration: underline;
        }
        [data-variant='danger'] {
          color: var(--war-color-danger);
        }
        [part='error'] {
          color: var(--war-color-danger);
          font-size: var(--war-font-size-sm);
        }
        form {
          display: flex;
          flex-wrap: wrap;
          gap: var(--war-space-sm);
          margin-block-start: var(--war-space-sm);
        }
        [part='input'] {
          flex: 1;
          min-inline-size: 8rem;
          font: inherit;
          color: inherit;
          background: var(--war-color-surface);
          border: var(--war-border-width) solid currentColor;
          border-radius: var(--war-radius-md);
          padding-inline: var(--war-space-sm);
        }
        [data-close='hover']:not(:hover, :focus-within) [part='close'] {
          opacity: 0;
        }
        [part='title'],
        [part='description'] {
          overflow-wrap: anywhere;
          min-inline-size: 0;
        }
        [part='region']:lang(ja),
        [part='region']:lang(zh),
        [part='region']:lang(ko) {
          line-break: strict;
          word-break: keep-all;
        }
`;
