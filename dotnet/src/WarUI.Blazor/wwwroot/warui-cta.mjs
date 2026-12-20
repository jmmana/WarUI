import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { a as n } from "./warui-features.mjs";
import { t as r } from "./warui-emit-modifier-variant-warning.mjs";
import { t as i } from "./warui-emit-dev-warning.mjs";
import { t as a } from "./warui-get-button-base.mjs";
import { t as o } from "./warui-is-hard-disabled.mjs";
// packages/components/dist/components/button/features/cta.js
var s = e`
  @layer war.components {
    /* Call-to-action (CTA) modifier & subtle finite attention effect */
    [part='base'][data-cta] {
      min-block-size: max(
        24px,
        var(
          --war-button-cta-min-height,
          calc(var(--war-control-block-size) + var(--war-space-sm))
        )
      );
      padding-inline: var(
        --war-button-cta-padding-inline,
        calc(var(--war-control-padding-inline) + var(--war-space-sm))
      );
      font-size: var(--war-button-cta-font-size, var(--war-font-size-lg));
      font-weight: var(--war-button-cta-font-weight, 700);
      letter-spacing: 0.01em;
    }

    [part='base'][data-attention] {
      animation: war-button-attention 1.2s ease-in-out 2;
    }

    @keyframes war-button-attention {
      0%,
      100% {
        transform: scale(1);
      }
      50% {
        transform: scale(1.03);
      }
    }
    :host([data-reduced-motion]) [part='base'][data-attention] {
      animation: none;
    }
  }
`;
function c(e) {
	let t = [...e.ownerDocument.querySelectorAll("war-button[cta]")].filter((e) => !e.hasAttribute("disabled"));
	t.length > 1 && i(e, {
		code: "multiple-cta",
		prop: "cta",
		value: String(t.length),
		suggestion: "single primary cta",
		message: "multiple active cta buttons detected on the same page; keep a single primary call-to-action."
	});
}
function l(e) {
	return n(e, "motion"), {
		willUpdate(t) {
			r(e, t, "cta", "link", "solid\" or \"gradient");
		},
		updated(n) {
			let r = e.cta && e.resolvedVariant !== "link", i = a(e);
			t(i, "data-cta", r), t(i, "data-attention", r && e.attention), r && e.isConnected && !o(e) && (n.has("cta") || n.has("variant") || n.has("disabled")) && c(e);
		}
	};
}
export { l as createController, c as emitMultipleCtaWarning, s as styles };
