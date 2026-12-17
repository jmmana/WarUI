import { a as e, i as t, o as n, t as r } from "./warui-shape-helpers.mjs";
// ../gemini-lote3/packages/core/dist/diagram/shapes-flowchart.js
var i = (e, t, n, r) => ({
	x: e,
	y: t,
	width: Math.max(0, n),
	height: Math.max(0, r)
}), a = (e, t, n) => ({
	...n,
	meta: {
		category: "flowchart",
		keywords: t,
		description: e
	}
}), o = (e, t) => {
	let n = Math.min(e, t) / 2;
	return [
		n,
		n,
		n,
		n
	];
}, s = (e, n, r, i) => `Q${t(e + (n - e) * .75)} ${t(r - i)} ${t((e + n) / 2)} ${t(r)}T${t(e)} ${t(r)}`, c = ({ width: e, height: t }) => Math.min(e, t) * .08, l = {
	"flow.process": a("A step or action.", [
		"step",
		"task",
		"action"
	], {
		geometry: ({ width: e, height: t, cornerRadius: r }) => n(e, t, r),
		cornerRadius: !0
	}),
	"flow.decision": a("A question with several outcomes.", [
		"condition",
		"if",
		"branch"
	], {
		geometry: ({ width: t, height: n }) => e([
			[t / 2, 0],
			[t, n / 2],
			[t / 2, n],
			[0, n / 2]
		]),
		textRegion: ({ width: e, height: t }) => i(e / 4, t / 4, e / 2, t / 2)
	}),
	"flow.terminator": a("Start or end of the flow.", [
		"start",
		"end",
		"stop"
	], {
		geometry: ({ width: e, height: t }) => n(e, t, o(e, t)),
		textRegion: ({ width: e, height: t }) => {
			let n = Math.min(e, t) * .25;
			return i(n, 0, e - n * 2, t);
		}
	}),
	"flow.data": a("Input or output of data.", [
		"input",
		"output",
		"io"
	], {
		geometry: ({ width: t, height: n }) => {
			let r = Math.min(t * .2, n * .5);
			return e([
				[r, 0],
				[t, 0],
				[t - r, n],
				[0, n]
			]);
		},
		textRegion: ({ width: e, height: t }) => {
			let n = Math.min(e * .2, t * .5);
			return i(n, 0, e - n * 2, t);
		}
	}),
	"flow.document": a("A document or report.", [
		"report",
		"file",
		"paper"
	], {
		geometry: ({ width: e, height: n }) => `M0 0L${t(e)} 0L${t(e)} ${t(n * .86)}${s(0, e, n * .86, n * .14)}Z`,
		textRegion: ({ width: e, height: t }) => i(0, 0, e, t * .78)
	}),
	"flow.multi-document": a("Several documents.", [
		"reports",
		"files",
		"stack"
	], {
		geometry: (e) => {
			let { width: n, height: r } = e, i = c(e), a = 2 * i + (r - 2 * i) * .86;
			return `M0 ${t(2 * i)}L${t(i)} ${t(2 * i)}L${t(i)} ${t(i)}L${t(2 * i)} ${t(i)}L${t(2 * i)} 0L${t(n)} 0L${t(n)} ${t(a - 2 * i)}L${t(n - i)} ${t(a - 2 * i)}L${t(n - i)} ${t(a - i)}L${t(n - 2 * i)} ${t(a - i)}L${t(n - 2 * i)} ${t(a)}${s(0, n - 2 * i, a, (r - 2 * i) * .14)}Z`;
		},
		decoration: (e) => {
			let { width: n, height: r } = e, i = c(e), a = 2 * i + (r - 2 * i) * .86;
			return `M${t(i)} ${t(2 * i)}L${t(n - 2 * i)} ${t(2 * i)}L${t(n - 2 * i)} ${t(a - i)}M${t(2 * i)} ${t(i)}L${t(n - i)} ${t(i)}L${t(n - i)} ${t(a - 2 * i)}`;
		},
		textRegion: (e) => {
			let t = c(e);
			return i(0, 2 * t, e.width - 2 * t, (e.height - 2 * t) * .78);
		}
	}),
	"flow.predefined-process": a("A process defined elsewhere.", ["subroutine", "subprocess"], {
		geometry: ({ width: e, height: t }) => n(e, t),
		decoration: ({ width: e, height: n }) => {
			let r = t(Math.min(e * .12, 16));
			return `M${r} 0L${r} ${t(n)}M${t(e - r)} 0L${t(e - r)} ${t(n)}`;
		},
		textRegion: ({ width: e, height: t }) => {
			let n = Math.min(e * .12, 16);
			return i(n, 0, e - n * 2, t);
		}
	}),
	"flow.manual-input": a("Data entered by a person.", ["keyboard", "entry"], {
		geometry: ({ width: t, height: n }) => e([
			[0, n * .25],
			[t, 0],
			[t, n],
			[0, n]
		]),
		textRegion: ({ width: e, height: t }) => i(0, t * .25, e, t * .75)
	}),
	"flow.manual-operation": a("A step done by hand.", ["manual", "trapezoid"], {
		geometry: ({ width: t, height: n }) => e([
			[0, 0],
			[t, 0],
			[t * .85, n],
			[t * .15, n]
		]),
		textRegion: ({ width: e, height: t }) => i(e * .15, 0, e * .7, t)
	}),
	"flow.preparation": a("Set-up before a step.", [
		"setup",
		"hexagon",
		"init"
	], {
		geometry: ({ width: t, height: n }) => {
			let r = Math.min(t * .2, n / 2);
			return e([
				[r, 0],
				[t - r, 0],
				[t, n / 2],
				[t - r, n],
				[r, n],
				[0, n / 2]
			]);
		},
		textRegion: ({ width: e, height: t }) => {
			let n = Math.min(e * .2, t / 2);
			return i(n, 0, e - n * 2, t);
		}
	}),
	"flow.database": a("Stored data.", [
		"cylinder",
		"storage",
		"db"
	], {
		geometry: ({ width: e, height: n }) => {
			let r = t(Math.min(n * .15, e * .25)), i = t(e / 2);
			return `M0 ${r}A${i} ${r} 0 0 1 ${t(e)} ${r}L${t(e)} ${t(n - r)}A${i} ${r} 0 0 1 0 ${t(n - r)}Z`;
		},
		decoration: ({ width: e, height: n }) => {
			let r = t(Math.min(n * .15, e * .25));
			return `M0 ${r}A${t(e / 2)} ${r} 0 0 0 ${t(e)} ${r}`;
		},
		textRegion: ({ width: e, height: t }) => {
			let n = Math.min(t * .15, e * .25);
			return i(0, n * 2, e, t - n * 3);
		}
	}),
	"flow.on-page-connector": a("Jump to another point of the same page.", [
		"connector",
		"circle",
		"link"
	], {
		geometry: ({ width: e, height: t }) => {
			let n = Math.min(e, t) / 2;
			return r(e / 2, t / 2, n, n);
		},
		textRegion: ({ width: e, height: t }) => {
			let n = Math.min(e, t) * Math.SQRT1_2;
			return i((e - n) / 2, (t - n) / 2, n, n);
		}
	}),
	"flow.off-page-connector": a("Jump to another page.", [
		"connector",
		"pentagon",
		"page"
	], {
		geometry: ({ width: t, height: n }) => e([
			[0, 0],
			[t, 0],
			[t, n * .6],
			[t / 2, n],
			[0, n * .6]
		]),
		textRegion: ({ width: e, height: t }) => i(0, 0, e, t * .7)
	}),
	"flow.delay": a("A wait.", ["wait", "pause"], {
		geometry: ({ width: e, height: n }) => {
			let r = Math.min(n / 2, e / 2);
			return `M0 0L${t(e - r)} 0A${t(r)} ${t(n / 2)} 0 0 1 ${t(e - r)} ${t(n)}L0 ${t(n)}Z`;
		},
		textRegion: ({ width: e, height: t }) => i(0, 0, e - Math.min(t / 2, e / 2) * .4, t)
	}),
	"flow.merge": a("Several flows become one.", ["triangle", "join"], {
		geometry: ({ width: t, height: n }) => e([
			[0, 0],
			[t, 0],
			[t / 2, n]
		]),
		textRegion: ({ width: e, height: t }) => i(e / 4, 0, e / 2, t / 2)
	}),
	"flow.display": a("Information shown to a person.", ["screen", "output"], {
		geometry: ({ width: e, height: n }) => {
			let r = e * .15, i = Math.min(e * .15, n / 2);
			return `M${t(r)} 0L${t(e - i)} 0A${t(i)} ${t(n / 2)} 0 0 1 ${t(e - i)} ${t(n)}L${t(r)} ${t(n)}L0 ${t(n / 2)}Z`;
		},
		textRegion: ({ width: e, height: t }) => i(e * .15, 0, e * .72, t)
	})
};
export { l as flowchartDiagramShapes };
