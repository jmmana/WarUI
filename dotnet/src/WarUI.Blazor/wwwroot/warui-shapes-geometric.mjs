import { a as e, n as t, t as n } from "./warui-shape-helpers.mjs";
// ../gemini-lote3/packages/core/dist/diagram/shapes-geometric.js
var r = (e, t, n, r) => ({
	x: e,
	y: t,
	width: Math.max(0, n),
	height: Math.max(0, r)
}), i = (e, t, n) => ({
	...n,
	meta: {
		category: "geometric",
		keywords: t,
		description: e
	}
}), a = (e, t, n, r, i) => ({
	default: t,
	min: n,
	max: r,
	step: i,
	description: e
}), o = (e, t, n) => r(e * (1 - n) / 2, t * (1 - n) / 2, e * n, t * n), s = {
	"geo.polygon": i("Regular polygon.", [
		"hexagon",
		"pentagon",
		"octagon"
	], {
		params: { sides: a("Number of sides.", 6, 3, 24, 1) },
		geometry: ({ width: n, height: r, params: i }) => e(t(n, r, Math.round(i.sides))),
		textRegion: ({ width: e, height: t }) => o(e, t, .6)
	}),
	"geo.star": i("Star.", [
		"badge",
		"favourite",
		"rating"
	], {
		params: {
			points: a("Number of points.", 5, 3, 24, 1),
			innerRatio: a("Inner radius as a share of the outer radius.", .45, .1, .95, .05)
		},
		geometry: ({ width: n, height: r, params: i }) => e(t(n, r, Math.round(i.points) * 2, (e) => e % 2 ? i.innerRatio : 1)),
		textRegion: ({ width: e, height: t, params: n }) => o(e, t, n.innerRatio * .9)
	}),
	"geo.arrow": i("Block arrow pointing right.", ["direction", "next"], {
		params: {
			headLength: a("Head length as a share of the width.", .4, .1, .9, .05),
			shaftWidth: a("Shaft thickness as a share of the height.", .5, .1, 1, .05)
		},
		geometry: ({ width: t, height: n, params: r }) => {
			let i = t * (1 - r.headLength), a = n * (1 - r.shaftWidth) / 2;
			return e([
				[0, a],
				[i, a],
				[i, 0],
				[t, n / 2],
				[i, n],
				[i, n - a],
				[0, n - a]
			]);
		},
		textRegion: ({ width: e, height: t, params: n }) => {
			let i = t * (1 - n.shaftWidth) / 2;
			return r(0, i, e * (1 - n.headLength / 2), t - i * 2);
		}
	}),
	"geo.chevron": i("Chevron pointing right.", ["step", "progress"], {
		params: { depth: a("Depth of the point as a share of the width.", .3, 0, .9, .05) },
		geometry: ({ width: t, height: n, params: r }) => {
			let i = t * r.depth;
			return e([
				[0, 0],
				[t - i, 0],
				[t, n / 2],
				[t - i, n],
				[0, n],
				[i, n / 2]
			]);
		},
		textRegion: ({ width: e, height: t, params: n }) => {
			let i = e * n.depth;
			return r(i, 0, Math.max(0, e - i * 2), t);
		}
	}),
	"geo.parallelogram": i("Parallelogram.", ["skew", "slanted"], {
		params: { skew: a("Slant as a share of the width; negative leans left.", .2, -.9, .9, .05) },
		geometry: ({ width: t, height: n, params: r }) => {
			let i = Math.abs(r.skew) * t;
			return r.skew >= 0 ? e([
				[i, 0],
				[t, 0],
				[t - i, n],
				[0, n]
			]) : e([
				[0, 0],
				[t - i, 0],
				[t, n],
				[i, n]
			]);
		},
		textRegion: ({ width: e, height: t, params: n }) => {
			let i = Math.abs(n.skew) * e;
			return r(i, 0, Math.max(0, e - i * 2), t);
		}
	}),
	"geo.trapezoid": i("Trapezoid.", ["funnel"], {
		params: { inset: a("Inset of the top side as a share of the width.", .2, 0, .5, .05) },
		geometry: ({ width: t, height: n, params: r }) => {
			let i = t * r.inset;
			return e([
				[i, 0],
				[t - i, 0],
				[t, n],
				[0, n]
			]);
		},
		textRegion: ({ width: e, height: t, params: n }) => {
			let i = e * n.inset;
			return r(i, 0, e - i * 2, t);
		}
	}),
	"geo.cross": i("Cross.", [
		"plus",
		"add",
		"medical"
	], {
		params: { thickness: a("Arm thickness as a share of the size.", .34, .05, 1, .01) },
		geometry: ({ width: t, height: n, params: r }) => {
			let i = t * (1 - r.thickness) / 2, a = n * (1 - r.thickness) / 2;
			return e([
				[i, 0],
				[t - i, 0],
				[t - i, a],
				[t, a],
				[t, n - a],
				[t - i, n - a],
				[t - i, n],
				[i, n],
				[i, n - a],
				[0, n - a],
				[0, a],
				[i, a]
			]);
		},
		textRegion: ({ width: e, height: t, params: n }) => {
			let i = t * (1 - n.thickness) / 2;
			return r(0, i, e, t - i * 2);
		}
	}),
	"geo.ring": i("Ring.", [
		"donut",
		"circle",
		"hole"
	], {
		params: { innerRatio: a("Size of the hole as a share of the ring.", .6, .05, .95, .05) },
		geometry: ({ width: e, height: t, params: r }) => n(e / 2, t / 2, e / 2, t / 2) + n(e / 2, t / 2, e / 2 * r.innerRatio, t / 2 * r.innerRatio, !0),
		textRegion: ({ width: e, height: t, params: n }) => o(e, t, n.innerRatio * Math.SQRT1_2)
	}),
	"geo.callout": i("Speech bubble with a tail.", [
		"bubble",
		"comment",
		"note"
	], {
		params: {
			tailPosition: a("Position of the tail along the bottom.", .25, .05, .95, .05),
			tailSize: a("Height of the tail as a share of the height.", .25, .05, .5, .05)
		},
		geometry: ({ width: t, height: n, params: r }) => {
			let i = n * (1 - r.tailSize), a = Math.min(t * .2, i), o = Math.max(0, Math.min(t - a, t * r.tailPosition - a / 2));
			return e([
				[0, 0],
				[t, 0],
				[t, i],
				[o + a, i],
				[o, n],
				[o, i],
				[0, i]
			]);
		},
		textRegion: ({ width: e, height: t, params: n }) => r(0, 0, e, t * (1 - n.tailSize))
	})
};
export { s as geometricDiagramShapes };
