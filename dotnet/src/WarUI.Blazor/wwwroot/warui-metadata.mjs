import { l as e, n as t, s as n } from "./warui-image-tools.mjs";
import { n as r, t as i } from "./warui-image-tools2.mjs";
// packages/components/dist/components/image-viewer/features/metadata.js
function a(e) {
	return e;
}
async function o(t, r = t.current?.src) {
	if (!r) return {};
	let i = {};
	try {
		let t = await fetch(r), a = await t.arrayBuffer();
		i.bytes = a.byteLength, i.format = e(new Uint8Array(a)) ?? t.headers.get("content-type") ?? void 0, Object.assign(i, n(a));
	} catch {}
	let a = await s(t, r);
	return a && (i.width = a.width, i.height = a.height), i;
}
function s(e, t) {
	let n = e.ownerDocument.defaultView?.Image;
	return n ? new Promise((e) => {
		let r = new n();
		r.onload = () => e({
			width: r.naturalWidth,
			height: r.naturalHeight
		}), r.onerror = () => e(null), r.src = t;
	}) : Promise.resolve(null);
}
async function c(e, t, n = 8) {
	let r = e.ownerDocument, i = r.createElement("img");
	i.crossOrigin = "anonymous";
	let a = new Promise((e) => {
		i.onload = () => e(!0), i.onerror = () => e(!1);
	});
	if (i.src = t, !await a) return null;
	let o = r.createElement("canvas");
	o.width = n, o.height = n;
	let s = o.getContext("2d", { willReadFrequently: !0 });
	if (!s) return null;
	s.drawImage(i, 0, 0, n, n);
	try {
		return s.getImageData(0, 0, n, n).data;
	} catch {
		return null;
	}
}
async function l(e, n = {}) {
	let { threshold: i = .95, step: o = 4 } = n, s = e.shown, l = [], u = [];
	for (let n = 0; n < s.length; n++) {
		let r = await c(e, s[n].src);
		r && (l.push(t(r)), u.push(n)), ((n + 1) % o === 0 || n === s.length - 1) && (a(e).send("progress", {
			done: n + 1,
			total: s.length
		}), a(e).speak(e.text("viewerProgress", {
			done: n + 1,
			total: s.length
		}), "minimal"), await new Promise((e) => setTimeout(e, 0)));
	}
	let d = r(l, i).map((e) => e.map((e) => s[u[e]].src));
	return e.duplicateGroups = d, a(e).send("duplicates", { groups: d }), d;
}
async function u(e, t = {}) {
	let n = e.current?.src;
	if (!n || e.permissions?.edit === !1) return null;
	let r = e.ownerDocument, o = r.createElement("img");
	o.crossOrigin = "anonymous";
	let s = new Promise((e) => {
		o.onload = () => e(!0), o.onerror = () => e(!1);
	});
	if (o.src = n, !await s) return null;
	let c = (t.angle ?? e.straighten) * Math.PI / 180, l = i(o.naturalWidth, o.naturalHeight, t.ratio ?? e.cropRatio), u = r.createElement("canvas");
	u.width = l.width, u.height = l.height;
	let d = u.getContext("2d");
	if (!d) return null;
	d.translate(l.width / 2, l.height / 2), d.rotate(c), d.drawImage(o, -(l.x + l.width / 2), -(l.y + l.height / 2));
	let f = await new Promise((e) => u.toBlob(e, "image/png"));
	if (!f) return null;
	let p = URL.createObjectURL(f);
	return e.edited && URL.revokeObjectURL(e.edited.url), e.edited = {
		url: p,
		width: l.width,
		height: l.height
	}, a(e).send("edit", {
		src: n,
		width: l.width,
		height: l.height,
		url: p
	}), {
		blob: f,
		url: p,
		width: l.width,
		height: l.height
	};
}
export { l as computeDuplicates, u as createEditedImage, o as loadImageMetadata };
