import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/button/features/dashed.js
var t = e`
  @layer war.components {
    /* Dashed add-action modifier (outlined & ghost) */
    [part='base'][data-dashed] {
      border-style: dashed;
      --_btn-fg: color-mix(
        in srgb,
        var(--_btn-color) 75%,
        var(--war-color-on-surface)
      );
      --_btn-border: var(--war-color-border);
    }

    [part='base'][data-dashed][data-inverse] {
      --_btn-fg: color-mix(in srgb, var(--war-color-surface) 85%, transparent);
      --_btn-border: color-mix(
        in srgb,
        var(--war-color-surface) 65%,
        transparent
      );
    }

    [part='base'][data-dashed]:hover:not([aria-disabled='true']),
    [part='base'][data-dashed][data-forced-state='hover'] {
      --_btn-fg: var(--_btn-color);
      --_btn-border: var(--_btn-color);
    }

    [part='base'][data-dashed][data-inverse]:hover:not([aria-disabled='true']),
    [part='base'][data-dashed][data-inverse][data-forced-state='hover'] {
      --_btn-fg: var(--war-color-surface);
      --_btn-border: var(--war-color-surface);
    }
  }
`;
export { t as styles };
