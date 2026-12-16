import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { i as n } from "./warui-features.mjs";
import { t as r } from "./warui-emit-button-event.mjs";
import { t as i } from "./warui-emit-dev-warning.mjs";
import { t as a } from "./warui-get-button-base.mjs";
// packages/components/dist/components/button/features/pressed.js
var o = e`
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
function s(e, t) {
	if (e.pressed === void 0 || e.hasAttribute("data-war-group-pressed") || e.closest("war-button-group")) return;
	let n = !e.pressed;
	e.controlled || (e.pressed = n), e.toggleable && !e.controlled && (e.selected = n), e.onPressedChange?.(n), r(e, "button-pressed-change", { pressed: n }), r(e, "selected-change", {
		selected: n,
		originalEvent: t
	});
}
function c(e) {
	return n(e, "click"), {
		willUpdate(t) {
			t.has("toggleable") && e.toggleable && (e.pressed ??= e.selected ?? !1), t.has("selected") && e.selected !== void 0 && (e.pressed = e.selected);
		},
		updated(n) {
			let r = a(e), { pressed: o } = e;
			r?.localName !== "a" && t(r, "aria-pressed", o === void 0 ? void 0 : String(o)), t(r, "data-selected", o === !0), n.has("label") && n.has("pressed") && n.get("label") && n.get("pressed") !== void 0 && i(e, {
				code: "toggle-label-change",
				prop: "label",
				value: e.label,
				suggestion: "keep one label",
				message: "a toggle button label must not change with its state; aria-pressed conveys it."
			}, "toggle-label-change");
		}
	};
}
export { c as createController, o as styles, s as togglePressed };
