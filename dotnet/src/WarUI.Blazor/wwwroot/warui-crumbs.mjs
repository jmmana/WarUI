import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/app-bar/features/crumbs.js
function n(n) {
	let r = n.getClean(n.breadcrumbs);
	if (!r.length) return t;
	let i = n.isNarrow && r.length > 1 ? [r.at(-2)] : r;
	return e`<nav part="row" aria-label="Breadcrumb">
    <ol part="breadcrumbs">
      ${i.map((i, a) => e`<li>
            ${a ? e`<span aria-hidden="true"
                    >${n.breadcrumbSeparator}
                  </span>` : t}
            ${i.href ? e`<a
                    href=${i.href}
                    aria-current=${i === r.at(-1) ? "page" : t}
                    ><bdi>${i.label}</bdi></a
                  >` : e`<bdi aria-current="page">${i.label}</bdi>`}
          </li>`)}
    </ol>
  </nav>`;
}
export { n as render };
