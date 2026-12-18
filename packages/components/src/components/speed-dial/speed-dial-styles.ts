import { css } from 'lit';

/** Trigger and action look of the speed dial. */
export const speedDialStyles = css`
      :host {
        --war-fab-fill: var(
          --war-speed-dial-trigger-bg,
          var(--war-color-primary)
        );
        --war-fab-text: var(
          --war-speed-dial-trigger-fg,
          var(--war-color-on-primary)
        );
        --war-fab-action-background: var(--war-speed-dial-action-bg);
        --war-fab-action-foreground: var(--war-speed-dial-action-fg);
        --war-fab-action-label-max-inline-size: var(
          --war-speed-dial-label-max-width,
          16rem
        );
        font-family: var(--war-speed-dial-font-family, inherit);
        user-select: none;
        touch-action: manipulation;
      }
      [part~='action'][data-intent='primary'] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      [part~='action'][data-intent='accent'] {
        background: var(--war-color-primary-container);
        color: var(--war-color-on-primary-container);
      }
      [part~='action'][data-intent='danger'] {
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
      }
      [part~='action']:hover {
        filter: brightness(0.95);
      }
      [part~='action']:active {
        transform: scale(0.95);
      }
    `;
