import { css, unsafeCSS } from 'lit';
import { OWN_KEYS, colorDecls, themeRules } from './stack-theme-rules.js';

/** Colour variables and theme scopes of the stack. */
export const stackThemeStyles = css`
      :host {
        --stac-surface: var(--war-color-surface, Canvas);
        --stac-border: var(--war-color-border, currentColor);
        --stac-focus: var(--war-color-focus-ring, Highlight);
      }
      @media (prefers-color-scheme: dark) {
        :host([data-war-theme='auto']:not([unstyled])) {
          ${unsafeCSS(colorDecls('--war-color-', 'dark', OWN_KEYS))}
        }
      }
      @supports (color: color-mix(in srgb, currentColor 6%, transparent)) {
        :host {
          --stac-surface: color-mix(
            in srgb,
            var(--war-color-on-surface, CanvasText) 6%,
            var(--war-color-surface, Canvas)
          );
        }
      }
      ${unsafeCSS(themeRules())}
`;
