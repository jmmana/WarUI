import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { t as n } from "./warui-get-button-base.mjs";
import { t as r } from "./warui-create-ancestor-observer.mjs";
// packages/components/dist/components/button/features/inverse.js
var i = e`
  @layer war.components {
    [part='base'][data-inverse] {
      --war-button-focus-ring-color: var(--war-color-surface);
      --_inv-tint: color-mix(
        in srgb,
        var(--_btn-color) 35%,
        var(--war-color-surface)
      );
      --_inv-soft-bg: color-mix(
        in srgb,
        var(--war-color-surface) 16%,
        transparent
      );
    }

    [part='base'][data-inverse][data-variant='solid'] {
      --_btn-bg: var(--war-color-surface);
      --_btn-fg: var(--_btn-color);
      --_btn-border: var(--war-color-surface);
    }

    [part='base'][data-inverse][data-variant='tonal'] {
      --_btn-bg: var(--_inv-soft-bg);
      --_btn-fg: var(--war-color-surface);
      --_btn-border: color-mix(
        in srgb,
        var(--war-color-surface) 24%,
        transparent
      );
    }

    [part='base'][data-inverse][data-variant='outlined'] {
      --_btn-bg: transparent;
      --_btn-fg: var(--_inv-tint);
      --_btn-border: var(--_inv-tint);
    }

    [part='base'][data-inverse][data-variant='ghost'],
    [part='base'][data-inverse][data-variant='link'] {
      --_btn-bg: transparent;
      --_btn-fg: var(--_inv-tint);
      --_btn-border: transparent;
    }

    [part='base'][data-inverse][data-variant='elevated'] {
      --_btn-bg: color-mix(
        in srgb,
        var(--war-color-surface) 16%,
        var(--war-color-on-surface)
      );
      --_btn-fg: var(--war-color-surface);
      --_btn-border: color-mix(
        in srgb,
        var(--war-color-surface) 28%,
        transparent
      );
    }

    [part='base'][data-inverse][data-variant='gradient'] {
      --_btn-fg: var(--war-color-surface);
    }
  }
`;
function a(e) {
	let t = e.parentElement;
	for (; t;) {
		let e = t.getAttribute("data-war-inverse");
		if (e !== null) return e !== "false";
		let n = t.getAttribute("data-war-surface");
		if (n === "inverse" || n === "default") return n === "inverse";
		if (t.localName === "war-card" && t.hasAttribute("inverse")) return t.getAttribute("inverse") !== "false";
		let r = t.getRootNode();
		t = t.parentElement ?? (r instanceof ShadowRoot ? r.host : null);
	}
	return !1;
}
function o(e) {
	return e.inverse ?? a(e);
}
function s(e) {
	let i;
	return {
		hostConnected() {
			let t = a(e);
			i = r(e, [
				"data-war-inverse",
				"data-war-surface",
				"inverse"
			], () => {
				let n = a(e);
				n !== t && (t = n, e.requestUpdate());
			});
		},
		hostDisconnected() {
			i?.();
		},
		updated() {
			t(n(e), "data-inverse", o(e));
		}
	};
}
export { s as createController, o as isInverse, a as resolveAncestorInverse, i as styles };
