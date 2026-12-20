import { css } from 'lit';

/** Estilos de barra de progreso, modos de escritura, acciones, entradas y estados de `WarToaster`. */
export const TOASTER_CARD_STYLES = css`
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
        :host(:not([unstyled])) [data-type='error'] {
          --tone: var(--war-toast-error-accent, var(--war-color-danger));
        }
        [data-variant-style='subtle'] {
          background: color-mix(
            in srgb,
            var(--tone) 12%,
            var(--war-color-surface)
          );
          border-color: transparent;
        }
        [data-variant-style='outlined'] {
          background: transparent;
          box-shadow: none;
        }
        [data-variant-style='filled'] {
          background: var(--tone);
          color: var(--war-color-surface);
        }
        [part='avatar'] {
          flex: none;
          inline-size: 2rem;
          block-size: 2rem;
          border-radius: 50%;
          object-fit: cover;
          overflow: hidden;
        }
        [data-lines]:not([data-expanded]) [part='description'] {
          display: -webkit-box;
          -webkit-box-orient: vertical;
          overflow: hidden;
          -webkit-line-clamp: var(--_lines);
          line-clamp: var(--_lines);
        }
        [data-lines='1'] {
          --_lines: 1;
        }
        [data-lines='2'] {
          --_lines: 2;
        }
        [data-lines='3'] {
          --_lines: 3;
        }
        [data-lines='4'] {
          --_lines: 4;
        }
        [data-lines='5'] {
          --_lines: 5;
        }
        [data-lines='6'] {
          --_lines: 6;
        }
        [part='expand'] {
          margin-block-start: var(--war-space-xs, 0.25rem);
        }
        [part='task-progress'] {
          display: block;
          inline-size: 100%;
          block-size: 0.375rem;
          margin-block-start: var(--war-space-xs, 0.25rem);
          accent-color: var(--tone);
        }
        [part='title'] {
          font-weight: var(--war-toast-title-font-weight, inherit);
        }
        :host([size='sm']) [part~='toast'] {
          font-size: var(--war-font-size-sm);
        }
        :host([size='lg']) [part~='toast'] {
          font-size: var(--war-font-size-lg, 1.125rem);
        }
        :host([size='lg']) {
          inline-size: min(30rem, calc(100vw - 2 * var(--war-space-md)));
        }
        :host([size='sm']) {
          inline-size: min(18rem, calc(100vw - 2 * var(--war-space-md)));
        }
        :host([density='compact']:not([unstyled])) [part~='toast'] {
          padding: var(--war-space-xs, 0.25rem) var(--war-space-sm);
        }
        :host([density='spacious']:not([unstyled])) [part~='toast'] {
          padding: var(--war-space-lg, 1.5rem);
        }
        :host([data-avoid='flip'][position^='bottom']) {
          inset-block: var(--_block) auto;
          inset-block-end: auto;
        }
        :host([data-avoid='flip'][position^='top']) {
          inset-block: auto var(--_block);
        }
        :host(:not([data-avoid])) {
          translate: 0 var(--war-toaster-avoid-shift, 0px);
        }
`;
