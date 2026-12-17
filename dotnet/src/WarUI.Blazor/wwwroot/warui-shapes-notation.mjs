import { a as e, i as t, o as n, t as r } from "./warui-shape-helpers.mjs";
// ../gemini-lote3/packages/core/dist/diagram/shapes-notation.js
var i = (e, t, n, r) => ({
	x: e,
	y: t,
	width: Math.max(0, n),
	height: Math.max(0, r)
}), a = (e) => (t, n, r) => ({
	...r,
	meta: {
		category: e,
		keywords: n,
		description: t
	}
}), o = a("bpmn"), s = a("uml"), c = a("network"), l = ({ width: t, height: n }) => e([
	[t / 2, 0],
	[t, n / 2],
	[t / 2, n],
	[0, n / 2]
]), u = ({ width: e, height: t }) => r(e / 2, t / 2, e / 2, t / 2), d = ({ width: e, height: t }, n) => i(e * n, t * n, e * (1 - 2 * n), t * (1 - 2 * n)), f = (e, n, r) => `M${t(e / 2)} ${t(n * r)}L${t(e / 2)} ${t(n * (1 - r))}M${t(e * r)} ${t(n / 2)}L${t(e * (1 - r))} ${t(n / 2)}`, p = {
	"bpmn.task": o("An atomic unit of work.", ["activity", "step"], { geometry: ({ width: e, height: t }) => n(e, t, [
		10,
		10,
		10,
		10
	]) }),
	"bpmn.subprocess": o("A collapsed sub-process with a plus marker.", ["collapsed", "activity"], {
		geometry: ({ width: e, height: t }) => n(e, t, [
			10,
			10,
			10,
			10
		]),
		decoration: ({ width: e, height: n }) => {
			let r = e / 2, i = n - 12;
			return `M${t(r - 6)} ${t(i - 6)}h12v12h-12ZM${t(r)} ${t(i - 3)}v6M${t(r - 3)} ${t(i)}h6`;
		},
		textRegion: ({ width: e, height: t }) => i(4, 4, e - 8, t - 22)
	}),
	"bpmn.start-event": o("Where a process starts.", ["event", "begin"], {
		geometry: u,
		textRegion: (e) => d(e, .2)
	}),
	"bpmn.intermediate-event": o("Something that happens during a process.", ["event", "catch"], {
		geometry: u,
		decoration: ({ width: e, height: t }) => r(e / 2, t / 2, e / 2 - 4, t / 2 - 4),
		textRegion: (e) => d(e, .25)
	}),
	"bpmn.end-event": o("Where a process ends (thick outline).", ["event", "finish"], {
		geometry: u,
		defaultStyle: { strokeWidth: 4 },
		textRegion: (e) => d(e, .2)
	}),
	"bpmn.gateway-exclusive": o("Exclusive (XOR) gateway.", ["decision", "xor"], {
		geometry: l,
		decoration: ({ width: e, height: n }) => `M${t(e * .35)} ${t(n * .35)}L${t(e * .65)} ${t(n * .65)}M${t(e * .65)} ${t(n * .35)}L${t(e * .35)} ${t(n * .65)}`,
		textRegion: (e) => d(e, .3)
	}),
	"bpmn.gateway-parallel": o("Parallel (AND) gateway.", [
		"fork",
		"join",
		"and"
	], {
		geometry: l,
		decoration: ({ width: e, height: t }) => f(e, t, .3),
		textRegion: (e) => d(e, .3)
	}),
	"bpmn.gateway-inclusive": o("Inclusive (OR) gateway.", ["or"], {
		geometry: l,
		decoration: ({ width: e, height: t }) => r(e / 2, t / 2, e * .18, t * .18),
		textRegion: (e) => d(e, .3)
	}),
	"bpmn.data-object": o("A data object (page with a folded corner).", ["document", "artifact"], {
		geometry: ({ width: t, height: n }) => {
			let r = Math.min(t, n) * .25;
			return e([
				[0, 0],
				[t - r, 0],
				[t, r],
				[t, n],
				[0, n]
			]);
		},
		decoration: ({ width: e, height: n }) => {
			let r = Math.min(e, n) * .25;
			return `M${t(e - r)} 0L${t(e - r)} ${t(r)}L${t(e)} ${t(r)}`;
		}
	}),
	"bpmn.data-store": o("A data store (cylinder).", ["database", "storage"], {
		geometry: ({ width: e, height: n }) => {
			let r = Math.min(n * .2, 14);
			return `M0 ${t(r)}A${t(e / 2)} ${t(r)} 0 0 1 ${t(e)} ${t(r)}L${t(e)} ${t(n - r)}A${t(e / 2)} ${t(r)} 0 0 1 0 ${t(n - r)}Z`;
		},
		decoration: ({ width: e, height: n }) => {
			let r = Math.min(n * .2, 14);
			return `M0 ${t(r)}A${t(e / 2)} ${t(r)} 0 0 0 ${t(e)} ${t(r)}`;
		}
	}),
	"bpmn.annotation": o("A text annotation bracket.", ["note", "comment"], {
		geometry: ({ width: t, height: n }) => e([
			[0, 0],
			[t, 0],
			[t, n],
			[0, n]
		]),
		defaultStyle: { fill: "none" }
	}),
	"bpmn.pool": o("A pool or lane with a title band.", ["swimlane", "lane"], {
		geometry: ({ width: e, height: t }) => n(e, t),
		decoration: ({ height: e }) => `M24 0L24 ${t(e)}`,
		textRegion: ({ width: e, height: t }) => i(28, 0, e - 32, t)
	})
}, m = {
	"uml.class": s("A class box with name, attribute and operation compartments.", ["classifier", "object"], {
		geometry: ({ width: e, height: t }) => n(e, t),
		decoration: ({ width: e, height: n }) => `M0 ${t(n * .3)}L${t(e)} ${t(n * .3)}M0 ${t(n * .65)}L${t(e)} ${t(n * .65)}`,
		textRegion: ({ width: e, height: t }) => i(4, 0, e - 8, t * .3)
	}),
	"uml.interface": s("An interface box with two compartments.", ["contract"], {
		geometry: ({ width: e, height: t }) => n(e, t),
		decoration: ({ width: e, height: n }) => `M0 ${t(n * .35)}L${t(e)} ${t(n * .35)}`,
		textRegion: ({ width: e, height: t }) => i(4, 0, e - 8, t * .35)
	}),
	"uml.actor": s("A stick figure actor.", ["person", "user"], {
		geometry: ({ width: e, height: t }) => r(e / 2, t * .14, Math.min(e, t) * .14, t * .12),
		decoration: ({ width: e, height: n }) => `M${t(e / 2)} ${t(n * .26)}L${t(e / 2)} ${t(n * .62)}M${t(e * .2)} ${t(n * .4)}L${t(e * .8)} ${t(n * .4)}M${t(e / 2)} ${t(n * .62)}L${t(e * .25)} ${t(n * .92)}M${t(e / 2)} ${t(n * .62)}L${t(e * .75)} ${t(n * .92)}`,
		textRegion: ({ width: e, height: t }) => i(0, t * .9, e, t * .1)
	}),
	"uml.use-case": s("A use case ellipse.", ["usecase", "behaviour"], {
		geometry: u,
		textRegion: (e) => d(e, .15)
	}),
	"uml.package": s("A package with a tab.", ["namespace", "folder"], {
		geometry: ({ width: t, height: n }) => e([
			[0, 0],
			[t * .4, 0],
			[t * .4, n * .14],
			[t, n * .14],
			[t, n],
			[0, n]
		]),
		textRegion: ({ width: e, height: t }) => i(4, t * .16, e - 8, t * .8)
	}),
	"uml.component": s("A component with two tabs.", ["module"], {
		geometry: ({ width: e, height: t }) => n(e, t),
		decoration: ({ width: e, height: n }) => {
			let r = e - 18;
			return `M${t(r)} ${t(n * .2)}h10v8h-10ZM${t(r)} ${t(n * .4)}h10v8h-10Z`;
		},
		textRegion: ({ width: e, height: t }) => i(4, 4, e - 28, t - 8)
	}),
	"uml.note": s("A note with a folded corner.", ["comment", "annotation"], {
		geometry: ({ width: t, height: n }) => e([
			[0, 0],
			[t - 14, 0],
			[t, 14],
			[t, n],
			[0, n]
		]),
		decoration: ({ width: e }) => `M${t(e - 14)} 0L${t(e - 14)} 14L${t(e)} 14`
	}),
	"uml.state": s("A state (rounded rectangle).", ["statechart"], { geometry: ({ width: e, height: t }) => n(e, t, [
		14,
		14,
		14,
		14
	]) }),
	"uml.initial-node": s("Initial pseudo-state (filled circle).", ["start"], {
		geometry: u,
		defaultStyle: { fill: "var(--war-color-on-surface)" }
	}),
	"uml.final-node": s("Final state (circle with a dot).", ["end", "stop"], {
		geometry: u,
		decoration: ({ width: e, height: t }) => r(e / 2, t / 2, e * .28, t * .28)
	}),
	"uml.fork-bar": s("Fork or join bar.", ["synchronisation"], {
		geometry: ({ width: e, height: t }) => n(e, t),
		defaultStyle: { fill: "var(--war-color-on-surface)" }
	}),
	"uml.lifeline": s("A sequence diagram lifeline head with a dashed line.", ["sequence", "participant"], {
		geometry: ({ width: e, height: t }) => n(e, Math.min(t, 36)),
		decoration: ({ width: e, height: n }) => `M${t(e / 2)} 36L${t(e / 2)} ${t(n)}`,
		textRegion: ({ width: e }) => i(0, 0, e, 36)
	}),
	"uml.activation": s("An activation bar on a lifeline.", ["execution"], { geometry: ({ width: e, height: t }) => n(e, t) })
}, h = {
	"net.server": c("A rack server.", ["host", "machine"], {
		geometry: ({ width: e, height: t }) => n(e, t, [
			6,
			6,
			6,
			6
		]),
		decoration: ({ width: e, height: n }) => `M0 ${t(n / 3)}L${t(e)} ${t(n / 3)}M0 ${t(2 * n / 3)}L${t(e)} ${t(2 * n / 3)}M${t(e * .1)} ${t(n / 6)}h${t(e * .1)}M${t(e * .1)} ${t(n / 2)}h${t(e * .1)}M${t(e * .1)} ${t(5 * n / 6)}h${t(e * .1)}`,
		textRegion: ({ width: e, height: t }) => i(e * .3, 0, e * .65, t)
	}),
	"net.router": c("A router (rounded box with arrows).", ["gateway"], {
		geometry: ({ width: e, height: t }) => r(e / 2, t / 2, e / 2, t / 2),
		decoration: ({ width: e, height: n }) => `M${t(e * .25)} ${t(n / 2)}L${t(e * .75)} ${t(n / 2)}M${t(e / 2)} ${t(n * .25)}L${t(e / 2)} ${t(n * .75)}`,
		textRegion: (e) => d(e, .3)
	}),
	"net.switch": c("A network switch.", ["hub"], {
		geometry: ({ width: e, height: t }) => n(e, t, [
			4,
			4,
			4,
			4
		]),
		decoration: ({ width: e, height: n }) => `M${t(e * .15)} ${t(n * .4)}L${t(e * .85)} ${t(n * .4)}M${t(e * .15)} ${t(n * .6)}L${t(e * .85)} ${t(n * .6)}`,
		textRegion: ({ width: e, height: t }) => i(0, t * .65, e, t * .35)
	}),
	"net.firewall": c("A firewall (brick wall).", ["security"], {
		geometry: ({ width: e, height: t }) => n(e, t),
		decoration: ({ width: e, height: n }) => `M0 ${t(n / 3)}L${t(e)} ${t(n / 3)}M0 ${t(2 * n / 3)}L${t(e)} ${t(2 * n / 3)}M${t(e / 2)} 0L${t(e / 2)} ${t(n / 3)}M${t(e / 4)} ${t(n / 3)}L${t(e / 4)} ${t(2 * n / 3)}M${t(3 * e / 4)} ${t(n / 3)}L${t(3 * e / 4)} ${t(2 * n / 3)}M${t(e / 2)} ${t(2 * n / 3)}L${t(e / 2)} ${t(n)}`
	}),
	"net.cloud": c("A cloud (internet or cloud service).", ["internet", "wan"], {
		geometry: ({ width: e, height: n }) => `M${t(e * .25)} ${t(n * .85)}A${t(e * .2)} ${t(n * .3)} 0 0 1 ${t(e * .22)} ${t(n * .45)}A${t(e * .22)} ${t(n * .3)} 0 0 1 ${t(e * .5)} ${t(n * .2)}A${t(e * .22)} ${t(n * .25)} 0 0 1 ${t(e * .78)} ${t(n * .45)}A${t(e * .2)} ${t(n * .28)} 0 0 1 ${t(e * .75)} ${t(n * .85)}Z`,
		textRegion: ({ width: e, height: t }) => i(e * .2, t * .35, e * .6, t * .4)
	}),
	"net.database": c("A database cylinder.", ["storage", "sql"], {
		geometry: ({ width: e, height: n }) => {
			let r = Math.min(n * .18, 16);
			return `M0 ${t(r)}A${t(e / 2)} ${t(r)} 0 0 1 ${t(e)} ${t(r)}L${t(e)} ${t(n - r)}A${t(e / 2)} ${t(r)} 0 0 1 0 ${t(n - r)}Z`;
		},
		decoration: ({ width: e, height: n }) => {
			let r = Math.min(n * .18, 16);
			return `M0 ${t(r)}A${t(e / 2)} ${t(r)} 0 0 0 ${t(e)} ${t(r)}`;
		}
	}),
	"net.workstation": c("A desktop computer.", ["pc", "desktop"], {
		geometry: ({ width: e, height: t }) => n(e, t * .7, [
			4,
			4,
			4,
			4
		]),
		decoration: ({ width: e, height: n }) => `M${t(e * .4)} ${t(n * .7)}L${t(e * .35)} ${t(n * .92)}L${t(e * .65)} ${t(n * .92)}L${t(e * .6)} ${t(n * .7)}M${t(e * .25)} ${t(n * .92)}L${t(e * .75)} ${t(n * .92)}`,
		textRegion: ({ width: e, height: t }) => i(4, 4, e - 8, t * .7 - 8)
	}),
	"net.laptop": c("A laptop.", ["notebook", "client"], {
		geometry: ({ width: e, height: t }) => n(e * .8, t * .65, [
			4,
			4,
			0,
			0
		]),
		decoration: ({ width: e, height: n }) => `M${t(e * .05)} ${t(n * .65)}L${t(e * .75)} ${t(n * .65)}L${t(e * .8)} ${t(n * .85)}L0 ${t(n * .85)}Z`,
		textRegion: ({ width: e, height: t }) => i(4, 4, e * .8 - 8, t * .65 - 8)
	}),
	"net.printer": c("A printer.", ["output"], {
		geometry: ({ width: e, height: t }) => n(e, t * .55, [
			6,
			6,
			6,
			6
		]),
		decoration: ({ width: e, height: n }) => `M${t(e * .2)} ${t(n * .55)}L${t(e * .2)} ${t(n * .95)}L${t(e * .8)} ${t(n * .95)}L${t(e * .8)} ${t(n * .55)}M${t(e * .3)} ${t(n * .75)}h${t(e * .4)}`
	}),
	"net.wireless-ap": c("A wireless access point.", ["wifi", "antenna"], {
		geometry: ({ width: e, height: t }) => n(e, t * .4, [
			6,
			6,
			6,
			6
		]),
		decoration: ({ width: e, height: n }) => `M${t(e * .5)} ${t(n * .4)}L${t(e * .5)} ${t(n * .55)}M${t(e * .3)} ${t(n * .75)}A${t(e * .25)} ${t(n * .25)} 0 0 1 ${t(e * .7)} ${t(n * .75)}M${t(e * .4)} ${t(n * .9)}A${t(e * .12)} ${t(n * .12)} 0 0 1 ${t(e * .6)} ${t(n * .9)}`
	}),
	"net.mobile": c("A phone or tablet.", ["phone", "tablet"], {
		geometry: ({ width: e, height: t }) => n(e * .5, t, [
			8,
			8,
			8,
			8
		]),
		decoration: ({ width: e, height: n }) => `M${t(e * .15)} ${t(n * .12)}L${t(e * .35)} ${t(n * .12)}M${t(e * .15)} ${t(n * .88)}L${t(e * .35)} ${t(n * .88)}`
	})
};
export { p as bpmnDiagramShapes, h as networkDiagramShapes, m as umlDiagramShapes };
