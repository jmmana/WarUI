import { r as e } from "./warui-lit.mjs";
import { i as t } from "./warui-features.mjs";
import { t as n } from "./warui-get-button-base.mjs";
import { t as r } from "./warui-get-button-runtime.mjs";
// packages/components/dist/components/button/features/ripple.js
var i = e`
  @layer war.components {
    [part='ripple'] {
      position: absolute;
      inline-size: 0.75rem;
      block-size: 0.75rem;
      margin: -0.375rem 0 0 -0.375rem;
      border-radius: 50%;
      background: currentcolor;
      opacity: 0.3;
      pointer-events: none;
      animation: war-button-ripple 500ms ease-out forwards;
    }
    @keyframes war-button-ripple {
      to {
        transform: scale(8);
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      [part='ripple'] {
        display: none;
      }
    }
  }
`;
function a(e) {
	return r(e).ripples ??= {
		live: [],
		pool: []
	};
}
function o(e, t) {
	let { live: n, pool: r } = a(e), i = t ? n.indexOf(t) : -1;
	!t || i < 0 || (n.splice(i, 1), t.remove(), r.length < (e.ripplePoolSize ?? 4) && r.push(t));
}
function s(e, t) {
	let r = n(e);
	if (!e.ripple || !r) return;
	let { live: i, pool: s } = a(e), c = r.getBoundingClientRect();
	for (; i.length >= Math.max(1, e.rippleMaxConcurrent ?? 4);) o(e, i[0]);
	let l = s.pop() ?? e.ownerDocument.createElement("span");
	l.setAttribute("part", "ripple"), l.setAttribute("aria-hidden", "true"), l.style.left = `${t ? t.clientX - c.left : c.width / 2}px`, l.style.top = `${t ? t.clientY - c.top : c.height / 2}px`, r.append(l), i.push(l), setTimeout(() => o(e, l), 500);
}
function c(e) {
	return t(e, "click"), {};
}
export { c as createController, s as createRipple, a as getRipples, i as styles };
