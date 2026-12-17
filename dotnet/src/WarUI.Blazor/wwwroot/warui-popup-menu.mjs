// ../gemini-lote3/packages/core/dist/grid/element-grouping-texts.js
var e = {
	expand: (e) => `Expand ${e}`,
	collapse: (e) => `Collapse ${e}`,
	selectGroup: (e) => `Select ${e}`,
	selectRow: (e) => `Select row ${e}`,
	columnMenu: (e) => `${e} menu`
};
// ../gemini-lote3/packages/core/dist/grid/popup-menu.js
function t(e, t, n = {}) {
	let r = e.ownerDocument, i = r.defaultView ?? window, a = n.presentation === "sheet", o = r.createElement("div");
	o.setAttribute("role", "menu"), n.labelledBy ? o.setAttribute("aria-labelledby", n.labelledBy) : o.setAttribute("aria-label", n.label ?? "Menu"), o.dataset.presentation = a ? "sheet" : "popover";
	let s = i.getComputedStyle(e).direction;
	o.dir = s, Object.assign(o.style, {
		position: "fixed",
		fontFamily: "var(--war-font-family, system-ui, sans-serif)",
		fontSize: a ? "15px" : "13px",
		zIndex: "1000",
		minWidth: "180px",
		maxHeight: "60vh",
		overflow: "auto",
		padding: "4px",
		boxSizing: "border-box",
		borderRadius: a ? "12px 12px 0 0" : "8px",
		border: "1px solid var(--war-color-border, CanvasText)",
		background: "var(--war-color-surface, Canvas)",
		color: "var(--war-color-on-surface, CanvasText)"
	});
	let c = !1, l = [], u = "", d = 0, f = (t = !0) => {
		c || (c = !0, r.removeEventListener("pointerdown", p, !0), o.remove(), t && e.isConnected && e.focus(), n.onClose?.());
	}, p = (e) => {
		o.contains(e.target) || f(!1);
	}, m = (e) => {
		if (e) {
			for (let t of l) t.tabIndex = t === e ? 0 : -1;
			e.focus();
		}
	}, h = (e, t, i) => {
		if (e.separator) {
			let e = r.createElement("div");
			e.setAttribute("role", "separator"), Object.assign(e.style, {
				blockSize: "1px",
				margin: "4px 6px",
				background: "var(--war-color-border, GrayText)"
			}), o.append(e);
			return;
		}
		let s = r.createElement("button");
		s.type = "button", s.tabIndex = -1, s.dataset.item = e.id;
		let c = e.checked !== void 0, u = a && !!e.items?.length;
		s.setAttribute("role", c ? "menuitemcheckbox" : "menuitem"), c && s.setAttribute("aria-checked", String(e.checked)), (e.disabled || !e.run && e.items && !u) && s.setAttribute("aria-disabled", "true"), u && s.setAttribute("aria-haspopup", "menu");
		let d = r.createElement("span");
		if (d.textContent = (e.checked ? "✓ " : "") + e.label, s.append(d), e.shortcut) {
			let t = r.createElement("kbd");
			t.textContent = e.shortcut, Object.assign(t.style, {
				font: "inherit",
				opacity: "0.7"
			}), s.append(t);
		}
		if (Object.assign(s.style, {
			display: "flex",
			justifyContent: "space-between",
			alignItems: "center",
			gap: "16px",
			width: "100%",
			minBlockSize: a ? "44px" : "",
			textAlign: "start",
			border: "0",
			background: "transparent",
			color: "inherit",
			font: "inherit",
			padding: "6px 10px",
			paddingInlineStart: `${10 + t * 14}px`,
			cursor: e.disabled ? "default" : "pointer",
			opacity: e.disabled ? "0.55" : "1"
		}), s.addEventListener("focus", () => n.onFocusChange?.(e)), s.addEventListener("click", (t) => {
			if (t.stopPropagation(), !e.disabled) {
				if (i) return i();
				if (u) return y(e.items);
				e.run && (f(), e.run());
			}
		}), l.push(s), o.append(s), !a) for (let n of e.items ?? []) h(n, t + 1);
	}, g = [], _ = t, v = (e) => {
		_ = e, l = [], o.replaceChildren(), g.length && h({
			id: "back",
			label: `‹ ${n.backLabel ?? "Back"}`
		}, 0, b);
		for (let t of e) h(t, 0);
		m(l[0]);
	}, y = (e) => {
		g.push(_), v(e);
	}, b = () => {
		let e = g.pop();
		e && v(e);
	};
	if (o.addEventListener("keydown", (e) => {
		e.stopPropagation();
		let t = l.indexOf(r.activeElement), i = n.loop !== !1, a = (t) => {
			e.preventDefault();
			let n = l.length - 1;
			m(l[i ? (t + l.length) % l.length : Math.max(0, Math.min(t, n))]);
		};
		if (e.key === "ArrowDown") a(t + 1);
		else if (e.key === "ArrowUp") a(t - 1);
		else if (e.key === "Home") a(0);
		else if (e.key === "End") a(l.length - 1);
		else if (e.key === "Escape") e.preventDefault(), g.length ? b() : f();
		else if (e.key === "Tab") f();
		else if (n.typeahead !== !1 && e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) {
			let n = Date.now();
			u = n - d > 500 ? e.key : u + e.key, d = n;
			let r = u.toLocaleLowerCase(), i = (e) => (e.firstElementChild?.textContent ?? "").replace(/^✓ /u, "").toLocaleLowerCase(), a = u.length === 1 ? t + 1 : Math.max(t, 0), o = [...l.slice(a), ...l.slice(0, a)].find((e) => i(e).startsWith(r));
			o && (e.preventDefault(), m(o));
		}
	}), r.body.append(o), v(t), a) Object.assign(o.style, {
		insetInline: "0",
		insetBlockEnd: "0",
		maxHeight: "70vh"
	});
	else {
		let t = e.getBoundingClientRect(), r = o.getBoundingClientRect(), a = s === "rtl" && !n.position ? t.right - r.width : t.left, c = n.position?.x ?? a, l = n.position?.y ?? t.bottom + 2;
		o.style.left = `${Math.max(4, Math.min(c, i.innerWidth - r.width - 4))}px`, o.style.top = `${Math.max(4, Math.min(l, i.innerHeight - r.height - 4))}px`;
	}
	return r.addEventListener("pointerdown", p, !0), {
		element: o,
		close: f
	};
}
export { e as n, t };
