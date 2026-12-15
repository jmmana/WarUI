import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/button/features/pressed.js
var t = e`
  @layer war.components {
    /* Pressed / selected toggle visuals with non-color indicator */
    [part='base'][aria-pressed='true'] {
      box-shadow:
        inset 0 0 0 2px var(--war-button-pressed-indicator, currentColor),
        var(--war-button-shadow, var(--_btn-shadow, none));
    }

    [part='base'][aria-pressed='true'][data-variant='ghost'],
    [part='base'][aria-pressed='true'][data-variant='outlined'] {
      --_btn-bg: var(--war-button-pressed-background, var(--_btn-soft-bg));
      --_btn-fg: var(--war-button-pressed-foreground, var(--_btn-soft-fg));
      --_btn-border: var(--war-button-pressed-border, var(--_btn-color));
    }

    [part='base'][aria-pressed='true'][data-variant='tonal'] {
      --_btn-bg: var(--war-button-pressed-background, var(--_btn-color));
      --_btn-fg: var(--war-button-pressed-foreground, var(--_btn-on));
    }

    [part='base'][aria-pressed='true'][data-variant='solid'],
    [part='base'][aria-pressed='true'][data-variant='gradient'] {
      box-shadow:
        0 0 0 2px var(--war-color-surface),
        0 0 0 4px var(--war-button-pressed-border, var(--_btn-color));
    }
  }
`;
export { t as styles };
