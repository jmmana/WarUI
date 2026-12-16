import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-apply-enum-fallback.mjs";
import { s as n } from "./warui-button-options.mjs";
// packages/components/dist/components/button/features/underline.js
var r = e`
  @layer war.components {
    [part='base'][data-variant='link'][data-underline='hover'] {
      text-decoration: none;
    }

    [part='base'][data-variant='link'][data-underline='hover']:hover:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='link'][data-underline='hover']:focus-visible,
    [part='base'][data-variant='link'][data-underline='hover'][data-forced-state='hover'],
    [part='base'][data-variant='link'][data-underline='hover'][data-forced-state='focus'] {
      text-decoration: underline;
    }

    [part='base'][data-variant='link'][data-underline='none'] {
      text-decoration: none;
    }

    [part='base'][data-variant='link'][data-underline='none']:hover:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='link'][data-underline='none']:focus-visible,
    [part='base'][data-variant='link'][data-underline='none'][data-forced-state='hover'],
    [part='base'][data-variant='link'][data-underline='none'][data-forced-state='focus'] {
      background-color: color-mix(in srgb, var(--_btn-color) 10%, transparent);
      box-shadow: inset 0 -1px 0 currentColor;
    }
  }
`;
function i(e) {
	return { willUpdate(r) {
		t(e, r, "underline", n, "always");
	} };
}
export { i as createController, r as styles };
