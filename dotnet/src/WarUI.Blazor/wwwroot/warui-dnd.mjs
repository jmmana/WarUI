// packages/components/dist/components/splitter/features/dnd.js
function e(e, t, n) {
	let r = t.getBoundingClientRect(), i = e.currentOrientation === "vertical" ? (n.clientY - r.top) / (r.height || 1) : (n.clientX - r.left) / (r.width || 1);
	return i < .25 ? "start" : i > .75 ? "end" : "tab";
}
function t(t, n) {
	let r = t;
	return {
		dragover: (t) => {
			if (r.dockable && r.dragged >= 0) {
				t.preventDefault();
				let i = e(r, t.currentTarget, t);
				(r.zone?.key !== n || r.zone.zone !== i) && (r.zone = {
					key: n,
					zone: i
				}, r.requestUpdate());
			} else r.rearrange && r.dragged >= 0 && t.preventDefault();
		},
		dragleave: () => {
			r.zone?.key === n && (r.zone = null, r.requestUpdate());
		},
		drop: (t) => {
			t.preventDefault();
			let i = r.dragged, a = r.dockable ? e(r, t.currentTarget, t) : null;
			r.dragged = -1, r.zone = null, i >= 0 && a ? r.dock(r.order[i], n, a) : i >= 0 && r.movePane(i, r.order.indexOf(n)), r.requestUpdate();
		}
	};
}
export { t as handlers };
