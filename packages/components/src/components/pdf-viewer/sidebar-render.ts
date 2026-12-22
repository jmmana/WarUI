/** Side panel: two views, thumbnails and outline. */
import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { nextRovingIndex } from '../../controllers/roving-tabindex.js';
import type { PdfViewerApi } from './pdf-viewer-api.js';
import { renderIcon } from './pdf-viewer-icons.js';
import { getSafeUrl } from './pdf-viewer-url.js';
import type {
  WarPdfViewerOutlineItem,
  WarPdfViewerSidebar,
} from './pdf-viewer-types.js';
import type { SidebarController } from './sidebar-controller.js';

const VIEWS = ['thumbnails', 'outline'] as const;

/** Goes to a page; on a narrow viewer the panel covers it, so it closes. */
function openPage(host: PdfViewerApi, page: number): void {
  host.goToPage(page);
  const frame = host.renderRoot.querySelector('.frame');
  if (frame && frame.clientWidth && frame.clientWidth < 480) host.sidebar = '';
}

/** Arrows, Home and End move along a row or column of buttons. */
function handleRove(
  host: PdfViewerApi,
  event: KeyboardEvent,
  selector: string,
  across: boolean,
): HTMLElement | undefined {
  const keys = across
    ? /^(ArrowLeft|ArrowRight|Home|End)$/
    : /^(ArrowUp|ArrowDown|Home|End)$/;
  if (!keys.test(event.key)) return undefined;
  const list = event.currentTarget as Element;
  const items = [...list.querySelectorAll<HTMLElement>(selector)];
  const index = items.indexOf(event.target as HTMLElement);
  if (index < 0) return undefined;
  const next = nextRovingIndex(index, event.key, {
    count: items.length,
    columns: across ? items.length : 1,
    wrap: across,
    rtl: host.isRtl,
    isEnabled: () => true,
  });
  event.preventDefault();
  event.stopPropagation();
  items[next]?.focus();
  return items[next];
}

function renderTabs(host: PdfViewerApi): TemplateResult {
  const names: Record<string, string> = {
    thumbnails: 'pdfViewerThumbnails',
    outline: 'pdfViewerOutline',
  };
  return html`<div
    class="tabs"
    role="tablist"
    @keydown=${(event: KeyboardEvent) =>
      handleRove(host, event, '[role=tab]', true)?.click()}
  >
    ${VIEWS.map(
      (view) =>
        html`<button
          type="button"
          role="tab"
          id="tab-${view}"
          aria-controls="panel"
          aria-selected=${host.sidebar === view}
          tabindex=${host.sidebar === view ? 0 : -1}
          @click=${() => (host.sidebar = view as WarPdfViewerSidebar)}
        >
          ${host.getText(names[view]!)}
        </button>`,
    )}
    <button
      type="button"
      class="control close"
      aria-label=${host.getText('pdfViewerCloseSidebar')}
      title=${host.getText('pdfViewerCloseSidebar')}
      @click=${() => (host.sidebar = '')}
    >
      ${renderIcon('close')}
    </button>
  </div>`;
}

function renderThumbnails(host: PdfViewerApi): TemplateResult {
  const pages = Array.from({ length: host.pageCount }, (_, i) => i + 1);
  return html`<ol
    class="thumbnails"
    @keydown=${(event: KeyboardEvent) =>
      handleRove(host, event, '[data-thumbnail]', false)}
  >
    ${repeat(
      pages,
      (page) => page,
      (page) =>
        html`<li>
          <button
            type="button"
            part="thumbnail"
            data-thumbnail=${page}
            tabindex=${page === host.page ? 0 : -1}
            aria-current=${page === host.page ? 'page' : nothing}
            aria-label=${host.getText('pdfViewerGoToPage', { page })}
            @click=${() => openPage(host, page)}
          >
            <span class="paper" aria-hidden="true"></span>
            <span aria-hidden="true">${page}</span>
          </button>
        </li>`,
    )}
  </ol>`;
}

/** A page button, a safe link or a plain heading. */
function renderEntry(
  host: PdfViewerApi,
  item: WarPdfViewerOutlineItem,
): TemplateResult {
  const url = getSafeUrl(item.url);
  if (item.page)
    return html`<button
      type="button"
      class="entry"
      aria-current=${item.page === host.page ? 'page' : nothing}
      @click=${() => openPage(host, item.page!)}
    >
      ${item.title}
    </button>`;
  if (url)
    return html`<a
      class="entry"
      href=${url}
      target="_blank"
      rel="noopener noreferrer"
      @click=${(event: Event) => {
        if (!host.send('link-click', { url }, true)) event.preventDefault();
      }}
      >${item.title}</a
    >`;
  return html`<span class="entry">${item.title}</span>`;
}

function renderBranch(
  host: PdfViewerApi,
  sidebar: SidebarController,
  items: readonly WarPdfViewerOutlineItem[],
  depth: number,
): TemplateResult {
  return html`<ul>
    ${items.map((item) => {
      // Depth is capped: a document must not be able to overflow the stack.
      const children = depth < 12 ? (item.items ?? []) : [];
      const open = !sidebar.collapsed.has(item);
      return html`<li>
        <div class="row">
          ${
            children.length
              ? html`<button
                  type="button"
                  class="control twisty"
                  aria-expanded=${open}
                  aria-label=${item.title}
                  @click=${() => {
                    if (open) sidebar.collapsed.add(item);
                    else sidebar.collapsed.delete(item);
                    host.requestUpdate();
                  }}
                >
                  ${renderIcon(open ? 'down' : 'next')}
                </button>`
              : html`<span class="twisty"></span>`
          }
          ${renderEntry(host, item)}
        </div>
        ${
          children.length && open
            ? renderBranch(host, sidebar, children, depth + 1)
            : nothing
        }
      </li>`;
    })}
  </ul>`;
}

function renderOutline(
  host: PdfViewerApi,
  sidebar: SidebarController,
): TemplateResult {
  const { outline } = sidebar;
  if (!outline?.length)
    return html`<p class="note" role="status">
      ${host.getText(outline ? 'pdfViewerNoOutline' : 'pdfViewerLoading')}
    </p>`;
  return html`<div class="outline" part="outline">
    ${renderBranch(host, sidebar, outline, 0)}
  </div>`;
}

/** Renders the tabs and the chosen view. */
export function renderSidebar(
  host: PdfViewerApi,
  sidebar: SidebarController,
): TemplateResult {
  return html`<aside
    class="sidebar"
    part="sidebar"
    @keydown=${(event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      host.sidebar = '';
      host.renderRoot.querySelector<HTMLElement>('.viewport')?.focus();
    }}
  >
    ${renderTabs(host)}
    <div
      class="panel"
      id="panel"
      role="tabpanel"
      aria-labelledby="tab-${host.sidebar}"
    >
      ${
        host.sidebar === 'outline'
          ? renderOutline(host, sidebar)
          : renderThumbnails(host)
      }
    </div>
  </aside>`;
}
