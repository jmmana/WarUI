import { css } from 'lit';

/** Styles (theme) for WarToaster. */
export const TOASTER_THEME_STYLES = css`
      @layer warui.components {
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
      }
`;
