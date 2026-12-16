import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { o as n } from "./warui-variants.mjs";
import { t as r } from "./warui-emit-dev-warning.mjs";
import { t as i } from "./warui-get-button-base.mjs";
import { t as a } from "./warui-get-slotted-label-text.mjs";
import { t as o } from "./warui-is-label-hidden.mjs";
import { d as s } from "./warui-button-layout.mjs";
import { t as c } from "./warui-apply-layout-fallback.mjs";
import { t as l } from "./warui-get-base-layout-value.mjs";
import { t as u } from "./warui-get-layout-value.mjs";
// packages/components/dist/components/button/features/shape.js
var d = e`
  @layer war.components {
    :host([data-shape='circle']) {
      display: inline-block;
      inline-size: auto;
      flex-shrink: 0;
      place-self: center;
    }

    [part='base'][data-shape='square'] {
      border-radius: 0;
    }

    [part='base'][data-shape='rounded'] {
      border-radius: var(
        --war-button-radius-rounded,
        var(--war-radius-lg, 0.75rem)
      );
    }

    [part='base'][data-shape='pill'] {
      border-radius: var(--war-radius-full, 9999px);
    }

    [part='base'][data-shape='pill'][data-overflow='wrap'],
    [part='base'][data-shape='pill'][data-multiline] {
      border-radius: calc(
        var(--war-button-height, var(--_btn-size-height, 2.25rem)) / 2
      );
    }

    [part='base'][data-shape='circle'] {
      border-radius: var(--war-radius-full, 9999px);
      inline-size: calc(
        var(
            --war-button-height,
            var(--_btn-size-height, var(--war-control-block-size))
          ) +
          var(--_btn-density-height-delta, 0rem)
      );
      block-size: calc(
        var(
            --war-button-height,
            var(--_btn-size-height, var(--war-control-block-size))
          ) +
          var(--_btn-density-height-delta, 0rem)
      );
      min-inline-size: 0;
      padding-inline: 0;
      padding-block: 0;
      flex-shrink: 0;
      justify-content: center;
    }

    [part='base'][data-shape='circle'] [part='label'] {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      white-space: nowrap;
      clip-path: inset(50%);
    }
  }
`;
function f(e) {
	return !!(e.label.trim() || e.getAttribute("aria-label")?.trim() || e.getAttribute("aria-labelledby")?.trim() || a(e) || e.textContent?.trim());
}
function p(e) {
	return {
		willUpdate(t) {
			c(e, t, "shape", s, "default", !0);
		},
		updated() {
			let a = l(e, u(e, "shape"), "default", (e) => n(e, s, void 0)), c = i(e);
			t(c, "data-shape", a), t(e, "data-shape", a === "default" ? void 0 : a), t(c?.querySelector("[part=label]"), "data-hidden", o(e)), a === "circle" && !f(e) && r(e, {
				code: "circle-missing-accessible-name",
				prop: "shape",
				value: "circle",
				suggestion: "aria-label",
				message: "shape=\"circle\" requires an accessible name via label, aria-label, aria-labelledby, or text content."
			}, "circle-name");
		}
	};
}
export { p as createController, f as hasAccessibleName, d as styles };
