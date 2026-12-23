/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment */
import { html, nothing } from 'lit';

type Host = Record<string, any>;
/** Renders the value. */
export function render(host: Host) {
  const all = host.getClean(host.breadcrumbs);
  if (!all.length) return nothing;
  // On narrow bars only the parent of the current page is kept.
  const crumbs = host.isNarrow && all.length > 1 ? [all.at(-2)!] : all;
  return html`<nav part="row" aria-label="Breadcrumb">
    <ol part="breadcrumbs">
      ${crumbs.map(
        (crumb: any, index: number) =>
          html`<li>
            ${
              index
                ? html`<span aria-hidden="true"
                    >${host.breadcrumbSeparator}
                  </span>`
                : nothing
            }
            ${
              crumb.href
                ? html`<a
                    href=${crumb.href}
                    aria-current=${crumb === all.at(-1) ? 'page' : nothing}
                    ><bdi>${crumb.label}</bdi></a
                  >`
                : html`<bdi aria-current="page">${crumb.label}</bdi>`
            }
          </li>`,
      )}
    </ol>
  </nav>`;
}
