import { css } from 'lit';

export const menuBarStylesLayout = css`
      :host {
        display: block;
        inline-size: 100%;
        min-inline-size: 0;
        background: var(--war-menu-bar-background, var(--war-color-surface));
        color: var(--war-menu-bar-color, var(--war-color-on-surface));
        border-block-end: 1px solid
          var(--war-menu-bar-border-color, var(--war-color-border));
        font-size: calc(
          var(--war-menu-bar-font-size, var(--war-font-size-md, 1rem)) *
            var(--war-menu-bar-font-scale, 1)
        );
        --war-context-bg: var(
          --war-menu-bar-menu-background,
          var(--war-color-surface)
        );
      }
      :host([orientation='vertical']) {
        inline-size: auto;
      }
      :host([sticky]) {
        position: sticky;
        inset-block-start: 0;
        z-index: var(--war-menu-bar-z-index, 100);
        transition: transform 200ms;
      }
      :host([data-offscreen]) {
        transform: translateY(-100%);
      }
      :host([data-bottom]) {
        position: fixed;
        inset: auto 0 0 0;
        z-index: var(--war-menu-bar-z-index, 100);
        padding-block-end: env(safe-area-inset-bottom);
        border-block-start: 1px solid var(--war-color-border);
      }
      [part='bar'] {
        display: flex;
        align-items: center;
        gap: var(--war-menu-bar-gap, var(--war-space-2xs, 0.25rem));
        padding: var(--war-menu-bar-padding, var(--war-space-2xs, 0.25rem));
        padding-inline: max(
          var(--war-menu-bar-padding, 0.25rem),
          env(safe-area-inset-left)
        );
        min-inline-size: 0;
        overflow: hidden;
      }
      :host([orientation='vertical']) [part='bar'] {
        flex-direction: column;
        align-items: stretch;
      }
      [part='menus'] {
        display: flex;
        flex: 1;
        gap: inherit;
        min-inline-size: 0;
      }
      :host([orientation='vertical']) [part='menus'] {
        flex-direction: column;
      }
      :host([align='center']) [part='menus'] {
        justify-content: center;
      }
      :host([align='end']) [part='menus'] {
        justify-content: flex-end;
      }
      :host([align='between']) [part='menus'] {
        justify-content: space-between;
      }
`;
