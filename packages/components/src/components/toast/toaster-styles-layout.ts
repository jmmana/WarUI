import { css } from 'lit';

/** Styles (layout) for WarToaster. */
export const TOASTER_LAYOUT_STYLES = css`
      /* Author CSS outside these layers always wins, whatever its specificity. */
      @layer warui.reset, warui.structural, warui.theme, warui.components;
      @layer warui.components {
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
        [part='progress'] {
          font-size: var(--war-font-size-sm);
        }
        [data-progress='bar'] {
          position: absolute;
          inset-inline-start: 0;
          inset-block-end: 0;
          block-size: 0.25rem;
          background: var(--tone);
        }
        [data-progress='bar'][data-axis='physical'] {
          inset-inline-start: auto;
          left: 0;
        }
        :host([writing-mode='vertical-rl']) [part='region'],
        [data-writing-mode='vertical-rl'] {
          writing-mode: vertical-rl;
        }
        :host([writing-mode='vertical-lr']) [part='region'],
        [data-writing-mode='vertical-lr'] {
          writing-mode: vertical-lr;
        }
        [data-writing-mode='horizontal-tb'] {
          writing-mode: horizontal-tb;
        }
        :host([text-orientation='upright']) [part='region'],
        [data-text-orientation='upright'] {
          text-orientation: upright;
        }
        [part='icon'][data-mirror] {
          scale: -1 1;
        }
        [part='timestamp'] {
          display: block;
          font-size: var(--war-font-size-sm);
          opacity: 0.75;
        }
        [data-progress='ring'] {
          inline-size: 1rem;
          block-size: 1rem;
          border-radius: 50%;
          background: conic-gradient(
            var(--tone) calc(var(--left) * 1%),
            transparent 0
          );
          flex: none;
        }
        [data-paused][part='progress'] {
          opacity: 0.45;
        }
        [part~='toast'] {
          --_x: 0px;
          --_y: 0.5rem;
          --_scale: 1;
          pointer-events: auto;
          position: relative;
          display: flex;
          align-items: flex-start;
          gap: var(--war-space-sm);
          transition:
            opacity var(--war-toast-duration-enter, 150ms)
              var(--war-toast-easing-enter, ease),
            translate var(--war-toast-duration-enter, 150ms)
              var(--war-toast-easing-enter, ease),
            scale var(--war-toast-duration-enter, 150ms)
              var(--war-toast-easing-enter, ease);
        }
        :host(:not([unstyled])) [part~='toast'] {
          --tone: var(--war-toast-accent, var(--war-color-on-surface));
          padding: var(--war-toast-padding, var(--war-space-md));
          font-family: var(--war-toast-font-family, inherit);
          background: var(--war-toast-bg, var(--war-color-surface));
          color: var(--war-toast-fg, var(--war-color-on-surface));
          border: var(--war-border-width) solid var(--tone);
          border-inline-start-width: 0.3rem;
          border-radius: var(--war-toast-radius, var(--war-radius-md));
          box-shadow: var(--war-toast-shadow, var(--war-elevation-md));
        }
        :host(:not([unstyled])) [data-type='info'] {
          --tone: var(--war-toast-info-accent, var(--war-color-info));
        }
        :host(:not([unstyled])) [data-type='success'] {
          --tone: var(--war-toast-success-accent, var(--war-color-success));
        }
        :host(:not([unstyled])) [data-type='warning'] {
          --tone: var(--war-toast-warning-accent, var(--war-color-warning));
        }
      }
`;
