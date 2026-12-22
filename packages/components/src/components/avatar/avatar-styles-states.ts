import { css } from 'lit';

/** States styles for WarAvatar; small avatars keep a 12px dot flush, so it covers no more of the initials. */
export const AVATAR_STATES_STYLES = css`
      @keyframes war-avatar-status-pulse {
        0%,
        100% {
          opacity: 1;
        }
        50% {
          opacity: 0.7;
        }
      }
      .frame {
        --war-avatar-gap: var(--war-space-2xs);
        --war-avatar-ring-w: var(
          --war-avatar-ring-width,
          calc(var(--war-border-width) * 2)
        );
        --war-avatar-dot: max(
          0.75rem,
          calc(var(--war-avatar-size, var(--war-control-block-size)) * 0.28)
        );
        --war-avatar-corner: min(
          var(--war-avatar-size, var(--war-control-block-size)) * 0.02,
          max(
            0px,
            var(--war-avatar-size, var(--war-control-block-size)) * 0.28 - 0.75rem
          )
        );
        border-radius: var(--war-avatar-radius, var(--war-radius-full));
        box-shadow: var(--war-avatar-elevation-shadow, none);
      }
      :host([shape='rounded']) .frame,
      :host([shape='square']) .frame {
        --war-avatar-corner: calc(
          var(--war-avatar-size, var(--war-control-block-size)) * -0.1
        );
      }
      .frame[data-elevation='1'] {
        --war-avatar-elevation-shadow: var(--war-elevation-sm);
      }
      .frame[data-elevation='2'] {
        --war-avatar-elevation-shadow: var(--war-elevation-md);
      }
      [part='ring'] {
        position: absolute;
        inset: calc((var(--war-avatar-gap) + var(--war-avatar-ring-w)) * -1);
        border-radius: calc(
          var(--war-avatar-radius, var(--war-radius-full)) +
            var(--war-avatar-gap) + var(--war-avatar-ring-w)
        );
        background: var(--war-avatar-ring-custom, var(--war-color-primary));
        pointer-events: none;
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
      [part='ring'][data-ring='gradient'] {
        background: linear-gradient(
          135deg,
          var(--war-color-primary),
          var(--war-color-info),
          var(--war-color-success)
        );
      }
      [part='ring'][data-seen] {
        background: var(--war-color-border-subtle);
      }
      .frame[data-ring] [part='base'] {
        box-shadow: 0 0 0 var(--war-avatar-gap) var(--war-color-surface);
      }
      :host([selected]) .frame[data-ring] [part='base'] {
        box-shadow:
          0 0 0 var(--war-avatar-gap) var(--war-color-surface),
          0 0 0 calc(var(--war-avatar-gap) + 2px) var(--war-color-primary);
      }
      [part='base'][data-fit='contain'] {
        background: var(--war-avatar-background, var(--war-color-neutral-container));
      }
      [part='base'][data-padding='none'] {
        --war-avatar-pad: 0px;
      }
      [part='base'][data-padding='xs'] {
        --war-avatar-pad: var(--war-space-xs);
      }
      [part='base'][data-padding='sm'] {
        --war-avatar-pad: var(--war-space-sm);
      }
      [part='base'][data-padding='md'] {
        --war-avatar-pad: var(--war-space-md);
      }
      [part='base'][data-padding='lg'] {
        --war-avatar-pad: var(--war-space-lg);
      }
      [part='base'][data-padding] [part='image'] {
        inset: var(--war-avatar-pad);
        inline-size: calc(100% - 2 * var(--war-avatar-pad));
        block-size: calc(100% - 2 * var(--war-avatar-pad));
      }
      [part='base'][data-fit='contain'] [part='image'] {
        object-fit: contain;
      }
      .silhouette {
        inline-size: 100%;
        block-size: 100%;
        fill: currentColor;
      }
      [part='status'],
      [part='mark'][data-corner] {
        position: absolute;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--war-avatar-dot);
        block-size: var(--war-avatar-dot);
        box-sizing: border-box;
        border: var(--war-border-width) solid var(--war-color-surface);
        border-radius: var(--war-radius-full);
        font-size: calc(var(--war-avatar-dot) * 0.7);
        line-height: 1;
        pointer-events: none;
        overflow: hidden;
      }
      [part='status'][data-tone='success'],
      [part='mark'][data-tone='success'] {
        background: var(--war-color-success);
        color: var(--war-color-on-success);
      }
      [part='status'][data-tone='warning'],
      [part='mark'][data-tone='warning'] {
        background: var(--war-color-warning);
        color: var(--war-color-on-warning);
      }
      [part='status'][data-tone='danger'] {
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
      }
      [part='status'][data-tone='neutral'],
      [part='mark'][data-tone='neutral'] {
        background: var(--war-color-neutral);
        color: var(--war-color-on-neutral);
      }
      [part='mark'][data-tone='primary'] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      [data-corner^='top'] {
        inset-block-start: var(--war-avatar-corner);
        inset-block-end: auto;
      }
      [data-corner^='bottom'] {
        inset-block-end: var(--war-avatar-corner);
        inset-block-start: auto;
      }
      [data-corner$='start'] {
        inset-inline-start: var(--war-avatar-corner);
        inset-inline-end: auto;
      }
      [data-corner$='end'] {
        inset-inline-end: var(--war-avatar-corner);
        inset-inline-start: auto;
      }
      [part='badge'] {
        position: absolute;
        z-index: 3;
        inset-block-start: calc(var(--war-indicator-size-md) * -0.4);
        inset-inline-end: calc(var(--war-indicator-size-md) * -0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        min-inline-size: var(--war-indicator-size-md);
        min-block-size: var(--war-indicator-size-md);
        padding-inline: var(--war-space-xs);
        border: var(--war-border-width) solid var(--war-color-surface);
        border-radius: var(--war-radius-full);
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
        font-family: var(--war-font-family);
        font-size: var(--war-font-size-xs);
        font-weight: var(--war-font-weight-semibold);
        font-variant-numeric: tabular-nums;
        line-height: 1;
        white-space: nowrap;
        pointer-events: none;
      }
      [part='overlay'] {
        position: absolute;
        inset: 0;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--war-avatar-radius, var(--war-radius-full));
        overflow: hidden;
        background: color-mix(
          in srgb,
          var(--war-color-on-surface) 60%,
          transparent
        );
        color: var(--war-color-surface);
        font-size: max(
          0.625rem,
          calc(var(--war-avatar-size, var(--war-control-block-size)) * 0.4)
        );
        opacity: 0;
        pointer-events: none;
        transition: opacity var(--war-duration-fast) var(--war-easing-standard);
      }
      [part='overlay'][hidden] {
        display: none;
      }
      [part='overlay'] ::slotted(*) {
        pointer-events: auto;
      }
      :host(:hover) [part='overlay'],
      :host(:focus-within) [part='overlay'] {
        opacity: 1;
      }
      @media (hover: none) {
        [part='overlay'] {
          opacity: 1;
        }
      }
      @media print {
        .frame {
          box-shadow: none;
        }
        [part='overlay'] {
          display: none;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='overlay'] {
          transition: none;
        }
      }
      @media (forced-colors: active) {
        [part='ring'] {
          background: CanvasText;
          forced-color-adjust: none;
        }
        [part='ring'][data-seen] {
          background: GrayText;
        }
        [part='status'],
        [part='mark'][data-corner],
        [part='badge'],
        [part='overlay'] {
          border-color: CanvasText;
          background: Canvas;
          color: CanvasText;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='image'] {
          transition: none;
        }
      }
`;
