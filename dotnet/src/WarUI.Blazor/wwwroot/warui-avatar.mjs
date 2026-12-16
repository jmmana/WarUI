import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-get-raw-label-text.mjs";
// packages/components/dist/functions/misc/get-button-initials.js
function i(e) {
	let t = e.trim().split(/\s+/u).filter(Boolean);
	return (t.length > 1 ? [t[0], t[t.length - 1]] : t).map((e) => Array.from(e)[0] ?? "").join("").toUpperCase();
}
// packages/components/dist/functions/misc/render-button-avatar.js
function a(e, n, r, a) {
	let o = i(n);
	return t`<span part="avatar" aria-hidden="true"
    >${e && !r ? t`<img src=${e} alt="" draggable="false" @error=${a} />` : o || t`<svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
            <path
              d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8a8 8 0 0 1 16 0Z"
            />
          </svg>`}</span
  >`;
}
// packages/components/dist/components/button/features/avatar.js
var o = e`
  @layer war.components {
    [part='avatar'] {
      flex: none;
      pointer-events: none;
      inline-size: var(--war-button-icon-size, 1em);
      block-size: var(--war-button-icon-size, 1em);
      display: inline-grid;
      place-items: center;
      overflow: hidden;
      border-radius: 50%;
      border: 1px solid currentcolor;
      font-size: 0.625em;
    }
    [part='avatar'] img,
    [part='avatar'] svg {
      max-inline-size: 100%;
      max-block-size: 100%;
      object-fit: contain;
    }
    @media (forced-colors: active) {
      [part='avatar'] {
        border-color: CanvasText;
      }
    }
  }
`, s = /* @__PURE__ */ new WeakSet();
function c(e) {
	return e.avatarName === void 0 && !e.avatarSrc ? n : a(e.avatarSrc, e.avatarName ?? r(e), s.has(e), () => {
		s.add(e), e.requestUpdate();
	});
}
function l(e) {
	return { willUpdate(t) {
		t.has("avatarSrc") && s.delete(e);
	} };
}
export { l as createController, c as render, o as styles };
