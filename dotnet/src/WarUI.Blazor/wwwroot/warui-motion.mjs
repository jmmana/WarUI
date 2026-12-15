import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/alert-dialog/features/motion.js
var t = (e) => e, n = e`
  war-modal[data-leaving]::part(dialog) {
    pointer-events: none;
  }
`;
async function r(e, n) {
	let r = t(e), i = r.modal?.shadowRoot?.querySelector("dialog"), a = r.motion;
	if (!i || !a || typeof i.animate != "function") return;
	let o = {
		opacity: "0",
		transform: {
			scale: "scale(0.9)",
			fade: "none",
			"slide-up": "translateY(2rem)",
			none: "none"
		}[e.motionPreset]
	}, s = {
		opacity: "1",
		transform: "none"
	}, c = n ? o : s;
	if (r.animation?.playState === "running") {
		let e = getComputedStyle(i);
		c = {
			opacity: e.opacity,
			transform: e.transform
		};
	}
	r.animation?.cancel();
	let l = i.animate([c, n ? s : o], {
		duration: a,
		easing: "ease-out",
		fill: n ? "none" : "forwards"
	});
	r.animation = l, await Promise.race([l.finished.catch(() => void 0), new Promise((e) => setTimeout(e, a + 100))]);
}
export { r as animateDialog, n as styles };
