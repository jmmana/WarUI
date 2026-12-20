import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/data-view/features/sort.js
function n(t, n, r) {
	return e`<button
      type="button"
      part="sort-level-up"
      aria-label=${`Move level ${n + 1} up`}
      ?disabled=${n === 0}
      @click=${() => t.moveSortLevel(n, n - 1, "user")}
    >
      ▲
    </button>
    <button
      type="button"
      part="sort-level-down"
      aria-label=${`Move level ${n + 1} down`}
      ?disabled=${n === r - 1}
      @click=${() => t.moveSortLevel(n, n + 1, "user")}
    >
      ▼
    </button>
    <button
      type="button"
      part="sort-level-remove"
      aria-label=${`Remove level ${n + 1}`}
      @click=${() => t.removeSortLevel(n, "user")}
    >
      ✕
    </button>`;
}
function r(t, r, i, c) {
	let l = t.sortOptions.find((e) => e.field === r.field)?.label ?? r.field;
	return e`<li
    part="sort-level"
    aria-label=${`Sort level ${i + 1} of ${c.length}: ${l}, ${r.direction === "desc" ? "descending" : "ascending"}`}
  >
    <select
      part="sort-level-field"
      aria-label=${`Field for level ${i + 1}`}
      @change=${o(t, i, r)}
    >
      ${s(t, r, c)}
    </select>
    <button
      type="button"
      part="sort-level-direction"
      aria-label=${r.direction === "desc" ? "Sort ascending" : "Sort descending"}
      @click=${a(t, i, r)}
    >
      ${r.direction === "desc" ? "↓" : "↑"}
    </button>
    ${n(t, i, c.length)}
  </li>`;
}
function i(n) {
	let i = n.sortDescriptors, a = i.length >= Math.max(1, n.maxSortLevels);
	return e`<ol part="sort-levels" aria-label="Sort levels">
    ${i.map((e, t) => r(n, e, t, i))}
    <li part="sort-level-actions">
      <button
        type="button"
        part="sort-add-level"
        ?disabled=${a || i.length >= n.sortOptions.length}
        @click=${() => n.addSortLevel(void 0, "asc", "user")}
      >
        Add level
      </button>
      ${a ? e`<span part="sort-level-hint">Maximum levels reached</span>` : t}
      <button
        type="button"
        part="sort-reset"
        ?disabled=${!i.length}
        @click=${() => n.setSort(null, "user")}
      >
        Reset
      </button>
    </li>
  </ol>`;
}
function a(e, t, n) {
	return () => {
		let r = e.getSort();
		r[t] = {
			...n,
			direction: n.direction === "desc" ? "asc" : "desc"
		}, e.setSort(r, "user");
	};
}
function o(e, t, n) {
	return (r) => {
		let i = e.getSort();
		i[t] = {
			...n,
			field: r.target.value
		}, e.setSort(i, "user");
	};
}
function s(t, n, r) {
	return t.sortOptions.map((t) => e`<option
                  value=${t.field}
                  ?selected=${t.field === n.field}
                  ?disabled=${t.field !== n.field && r.some((e) => e.field === t.field)}
                >
                  ${t.label ?? t.field}
                </option>`);
}
function c(n) {
	if (!n.sortOptions.length) return t;
	let r = n.sortDescriptors[0], i = [...n.showUnsorted ? [{
		field: null,
		label: "Unsorted"
	}] : [], ...n.sortOptions.map((e) => ({
		field: e.field,
		label: e.label ?? e.field
	}))], { move: a, choose: o } = d(n, r);
	return e`<div part="sort" role="group" aria-label="Sort">
    <button
      type="button"
      part="sort-button"
      ?disabled=${n.mode === "server" && n.serverCapabilities.sort === !1}
      title=${n.mode === "server" && n.serverCapabilities.sort === !1 ? "The server does not support sorting" : ""}
      aria-haspopup="listbox"
      aria-expanded=${String(n.sortMenuOpen)}
      @click=${() => {
		n.sortMenuOpen = !n.sortMenuOpen, n.sortMenuOpen && n.updateComplete.then(() => n.renderRoot.querySelector("[part=\"sort-option\"][aria-selected=\"true\"], [part=\"sort-option\"]")?.focus());
	}}
      @keydown=${(e) => {
		e.key === "ArrowDown" && !n.sortMenuOpen && (e.preventDefault(), e.currentTarget.click());
	}}
    >
      ${n.sortLabel()}
    </button>
    ${l(n, r)}
    ${u(n, a, i, r, o)}
  </div>`;
}
function l(n, r) {
	return n.showSortDirection ? e`<button
            type="button"
            part="sort-direction"
            aria-pressed=${String(r?.direction === "desc")}
            aria-label=${r?.direction === "desc" ? "Sort ascending" : "Sort descending"}
            ?disabled=${!r}
            @click=${() => r && n.setSort({
		field: r.field,
		direction: r.direction === "desc" ? "asc" : "desc"
	}, "user")}
          >
            ${r?.direction === "desc" ? "↓" : "↑"}
          </button>` : t;
}
function u(n, r, a, o, s) {
	return n.sortMenuOpen && n.multiSort ? i(n) : n.sortMenuOpen ? e`<div
              role="listbox"
              part="sort-list"
              aria-label="Sort by"
              @keydown=${r}
            >
              ${a.map((t) => e`<div
                    role="option"
                    part="sort-option"
                    tabindex="-1"
                    aria-selected=${String((o?.field ?? null) === t.field)}
                    @click=${() => s(t.field)}
                  >
                    ${t.label}
                  </div>`)}
            </div>` : t;
}
function d(e, t) {
	return {
		move: (t) => {
			let n = [...e.renderRoot.querySelectorAll("[part=\"sort-option\"]")], r = n.indexOf(t.target);
			if (t.key === "ArrowDown") n[Math.min(n.length - 1, r + 1)]?.focus();
			else if (t.key === "ArrowUp") n[Math.max(0, r - 1)]?.focus();
			else if (t.key === "Escape") e.sortMenuOpen = !1, e.updateComplete.then(() => e.renderRoot.querySelector("[part=\"sort-button\"]")?.focus());
			else if (t.key === "Enter" || t.key === " ") t.preventDefault(), t.target.click();
			else return;
			t.preventDefault();
		},
		choose: (n) => {
			let r = e.sortOptions.find((e) => e.field === n);
			e.setSort(n === null ? null : {
				field: n,
				direction: t?.field === n ? t.direction : r?.defaultDirection ?? "asc"
			}, "user"), e.sortMenuOpen = !1, e.updateComplete.then(() => e.renderRoot.querySelector("[part=\"sort-button\"]")?.focus());
		}
	};
}
export { i as multiSortPanel, c as render };
