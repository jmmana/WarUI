// packages/components/dist/components/button/button-layout.js
var e = [
	"xs",
	"sm",
	"md",
	"lg",
	"xl"
], t = [
	"compact",
	"comfortable",
	"spacious"
], n = [
	"default",
	"square",
	"rounded",
	"pill",
	"circle"
], r = [
	"start",
	"center",
	"end",
	"space-between"
], i = [
	"visible",
	"ellipsis",
	"wrap",
	"clip"
], a = ["center", "top"], o = [
	"start",
	"center",
	"end"
], s = [
	"stretch",
	"start",
	"center",
	"end"
], c = ["viewport", "container"], l = ["coarse", "always"], u = [
	"base",
	"sm",
	"md",
	"lg",
	"xl"
], d = {
	sm: 640,
	md: 768,
	lg: 1024,
	xl: 1280
}, f = {
	xs: {
		height: "1.75rem",
		heightPx: 28,
		paddingInline: "0.5rem",
		paddingInlinePx: 8,
		fontSize: "0.75rem",
		fontSizePx: 12,
		iconSize: "0.875rem",
		iconSizePx: 14,
		gap: "0.25rem",
		gapPx: 4
	},
	sm: {
		height: "2rem",
		heightPx: 32,
		paddingInline: "0.625rem",
		paddingInlinePx: 10,
		fontSize: "0.875rem",
		fontSizePx: 14,
		iconSize: "1rem",
		iconSizePx: 16,
		gap: "0.375rem",
		gapPx: 6
	},
	md: {
		height: "2.25rem",
		heightPx: 36,
		paddingInline: "0.75rem",
		paddingInlinePx: 12,
		fontSize: "1rem",
		fontSizePx: 16,
		iconSize: "1.125rem",
		iconSizePx: 18,
		gap: "0.5rem",
		gapPx: 8
	},
	lg: {
		height: "2.75rem",
		heightPx: 44,
		paddingInline: "1rem",
		paddingInlinePx: 16,
		fontSize: "1.125rem",
		fontSizePx: 18,
		iconSize: "1.25rem",
		iconSizePx: 20,
		gap: "0.5rem",
		gapPx: 8
	},
	xl: {
		height: "3.25rem",
		heightPx: 52,
		paddingInline: "1.25rem",
		paddingInlinePx: 20,
		fontSize: "1.25rem",
		fontSizePx: 20,
		iconSize: "1.5rem",
		iconSizePx: 24,
		gap: "0.625rem",
		gapPx: 10
	}
}, p = {
	compact: {
		heightDelta: "-0.25rem",
		heightDeltaPx: -4,
		gapDelta: "-0.125rem",
		gapDeltaPx: -2,
		paddingBlock: "0.0625rem",
		scale: "0.88"
	},
	comfortable: {
		heightDelta: "0rem",
		heightDeltaPx: 0,
		gapDelta: "0rem",
		gapDeltaPx: 0,
		paddingBlock: "var(--war-space-2xs)",
		scale: "1"
	},
	spacious: {
		heightDelta: "0.375rem",
		heightDeltaPx: 6,
		gapDelta: "0.125rem",
		gapDeltaPx: 2,
		paddingBlock: "var(--war-space-xs)",
		scale: "1.15"
	}
}, m = /^(?:0|-?\d+(?:\.\d+)?(?:px|rem|em|ch|ex|vw|vh|vmin|vmax|cqw|cqh|cqi|cqb|%)?|calc\(.+\)|min\(.+\)|max\(.+\)|clamp\(.+\))$/i, h = /* @__PURE__ */ new Set([
	"height",
	"paddingInline",
	"fontSize",
	"iconSize",
	"gap"
]), g = new Set(u);
export { d as _, p as a, i as c, n as d, e as f, h as g, m as h, t as i, c as l, o as m, u as n, l as o, f as p, r, a as s, g as t, s as u };
