import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { i as n } from "./warui-features.mjs";
import { t as r } from "./warui-variants.mjs";
import { t as i } from "./warui-get-closest-option.mjs";
import { t as a } from "./warui-emit-dev-warning.mjs";
import { t as o } from "./warui-get-button-base.mjs";
import { t as s } from "./warui-apply-enum-fallback.mjs";
import { l as c, t as l } from "./warui-button-options.mjs";
import { t as u } from "./warui-button-tone-styles.mjs";
// packages/components/dist/components/button/features/variant.js
var d = e`
  @layer war.components {
    ${u}
    :host {
      --war-button-active-opacity: 0.14;
      --war-button-shadow-0: none;
      --war-button-shadow-1:
        0 1px 3px color-mix(in srgb, var(--war-color-on-surface) 18%, transparent),
        0 1px 2px color-mix(in srgb, var(--war-color-on-surface) 12%, transparent);
      --war-button-shadow-2:
        0 4px 10px
          color-mix(in srgb, var(--war-color-on-surface) 18%, transparent),
        0 2px 4px color-mix(in srgb, var(--war-color-on-surface) 12%, transparent);
      --war-button-shadow-3:
        0 8px 18px
          color-mix(in srgb, var(--war-color-on-surface) 22%, transparent),
        0 4px 6px color-mix(in srgb, var(--war-color-on-surface) 14%, transparent);
    }

    [part='base'][data-variant='tonal'] {
      --_btn-bg: var(--_btn-soft-bg);
      --_btn-fg: var(--_btn-soft-fg);
      --_btn-border: transparent;
    }

    [part='base'][data-variant='outlined'] {
      --_btn-bg: transparent;
      --_btn-fg: var(--_btn-color);
      --_btn-border: var(--_btn-custom-border, var(--_btn-color));
    }

    [part='base'][data-variant='ghost'] {
      --_btn-bg: transparent;
      --_btn-fg: var(--_btn-color);
      --_btn-border: transparent;
    }

    [part='base'][data-variant='link'] {
      --_btn-bg: transparent;
      --_btn-fg: var(--_btn-color);
      --_btn-border: transparent;
      min-inline-size: auto;
      min-block-size: auto;
      padding-inline: 0;
      padding-block: 0;
      border-width: 0;
      border-radius: var(--war-radius-sm);
      vertical-align: baseline;
      font-weight: var(--war-button-font-weight, inherit);
      text-decoration: underline;
      text-underline-offset: 0.18em;
    }

    [part='base'][data-variant='link']::before {
      display: none;
    }

    [part='base'][data-variant='elevated'] {
      --_btn-bg: var(--war-color-surface);
      --_btn-fg: var(--_btn-color);
      --_btn-border: var(--war-color-border-subtle);
      --_btn-shadow: var(--war-button-shadow-1);
    }

    [part='base'][data-variant='elevated'][data-elevation='0'] {
      --_btn-bg: var(--_btn-soft-bg);
      --_btn-fg: var(--_btn-soft-fg);
      --_btn-border: transparent;
      --_btn-shadow: var(--war-button-shadow-0);
    }

    [part='base'][data-variant='elevated'][data-elevation='1'] {
      --_btn-shadow: var(--war-button-shadow-1);
    }

    [part='base'][data-variant='elevated'][data-elevation='2'] {
      --_btn-shadow: var(--war-button-shadow-2);
    }

    [part='base'][data-variant='elevated'][data-elevation='3'] {
      --_btn-shadow: var(--war-button-shadow-3);
    }

    [part='base'][data-variant='elevated'][data-elevation='0']:hover:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='0'][data-forced-state='hover'] {
      --_btn-shadow: var(--war-button-shadow-1);
    }

    [part='base'][data-variant='elevated'][data-elevation='1']:hover:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='1'][data-forced-state='hover'] {
      --_btn-shadow: var(--war-button-shadow-2);
    }

    [part='base'][data-variant='elevated'][data-elevation='2']:hover:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='2'][data-forced-state='hover'] {
      --_btn-shadow: var(--war-button-shadow-3);
    }

    [part='base'][data-variant='elevated'][data-elevation='3']:hover:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='3'][data-forced-state='hover'] {
      --_btn-shadow: var(--war-button-shadow-3);
    }

    [part='base'][data-variant='elevated'][data-elevation='0']:active:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='0'][data-forced-state='active'],
    [part='base'][data-variant='elevated'][data-elevation='1']:active:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='1'][data-forced-state='active'] {
      --_btn-shadow: var(--war-button-shadow-0);
    }

    [part='base'][data-variant='elevated'][data-elevation='2']:active:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='2'][data-forced-state='active'] {
      --_btn-shadow: var(--war-button-shadow-1);
    }

    [part='base'][data-variant='elevated'][data-elevation='3']:active:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='3'][data-forced-state='active'] {
      --_btn-shadow: var(--war-button-shadow-2);
    }

    :host([data-war-theme='dark'])
      [part='base'][data-variant='elevated']:not([data-elevation='0']),
    :host([data-resolved-scheme='dark'])
      [part='base'][data-variant='elevated']:not([data-elevation='0']) {
      --_btn-bg: color-mix(
        in srgb,
        var(--war-color-on-surface) 8%,
        var(--war-color-surface)
      );
    }

    :host([data-war-theme='dark'])
      [part='base'][data-variant='elevated'][data-elevation='2'],
    :host([data-resolved-scheme='dark'])
      [part='base'][data-variant='elevated'][data-elevation='2'] {
      --_btn-bg: color-mix(
        in srgb,
        var(--war-color-on-surface) 11%,
        var(--war-color-surface)
      );
    }

    :host([data-war-theme='dark'])
      [part='base'][data-variant='elevated'][data-elevation='3'],
    :host([data-resolved-scheme='dark'])
      [part='base'][data-variant='elevated'][data-elevation='3'] {
      --_btn-bg: color-mix(
        in srgb,
        var(--war-color-on-surface) 14%,
        var(--war-color-surface)
      );
    }

    @media (prefers-color-scheme: dark) {
      :host(:not([data-war-theme='light']):not([data-resolved-scheme='light']))
        [part='base'][data-variant='elevated']:not([data-elevation='0']) {
        --_btn-bg: color-mix(
          in srgb,
          var(--war-color-on-surface) 8%,
          var(--war-color-surface)
        );
      }
    }

    [part='base'][data-variant='gradient'] {
      --_grad-from: var(
        --war-button-gradient-from,
        var(--_custom-grad-from, var(--_btn-color))
      );
      --_grad-to: var(
        --war-button-gradient-to,
        var(
          --_custom-grad-to,
          color-mix(in srgb, var(--_btn-color) 72%, var(--war-color-on-surface))
        )
      );
      --_btn-bg: var(--_grad-from);
      --_btn-bg-image: linear-gradient(
        var(--war-button-gradient-angle, 135deg),
        var(--_grad-from),
        var(--_grad-to)
      );
      --_btn-fg: var(--_custom-grad-fg, var(--_btn-on));
      --_btn-border: transparent;
    }

    [part='base'][data-variant='gradient'][data-gradient-flat] {
      --_btn-bg-image: none;
    }

    [part='base'][data-variant='gradient']:hover:not([aria-disabled='true']),
    [part='base'][data-variant='gradient'][data-forced-state='hover'] {
      filter: brightness(1.06);
    }

    [part='base'][data-variant='gradient']:active:not([aria-disabled='true']),
    [part='base'][data-variant='gradient'][data-forced-state='active'] {
      filter: brightness(0.94);
    }

    [part='base'][data-variant='link'][aria-disabled='true']:not(
        [aria-busy='true']
      ) {
      background-color: transparent;
      border-color: transparent;
    }
  }
`;
function f(e) {
	let { variant: t, appearance: n } = e;
	return c.includes(t) ? t : t === "tertiary" ? n === "soft" ? "tonal" : "outlined" : n === "outlined" ? "outlined" : n === "soft" ? "tonal" : "solid";
}
function p(e) {
	return {
		willUpdate(t) {
			s(e, t, "appearance", r, void 0);
			let n = e.variant;
			if (!t.has("variant") || n === void 0 || l.includes(n)) return;
			let o = i(String(n), l) ?? "solid";
			a(e, {
				code: "invalid-variant",
				prop: "variant",
				value: String(n),
				suggestion: o,
				message: `unknown variant "${String(n)}", falling back to "solid". Did you mean "${o}"?`
			});
		},
		updated() {
			let r = o(e), i = f(e);
			t(r, "data-variant", i), t(r, "data-elevation", i === "elevated" ? String(e.elevation) : void 0), t(r, "data-underline", i === "link" ? e.underline : void 0), i === "gradient" && n(e, "color");
		}
	};
}
export { p as createController, f as resolveVariant, d as styles };
