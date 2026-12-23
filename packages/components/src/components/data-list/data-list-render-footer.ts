import { html,nothing } from 'lit';
import type { DataListHost } from './data-list-host.js';
import { helpView } from './data-list-announcements-help.js';
import { conflictView } from './data-list-drag-reorder.js';
import { undoToastView } from './data-list-editor-rows.js';
import { perfOverlayView } from './data-list-performance-theme.js';

type LayoutName = ReturnType<DataListHost['currentLayout']>;

/** Renders the load-more footer for the current load mode. */
export function renderLoadFooter(host: DataListHost) {
  return host.loadMode === 'none'
    ? nothing
    : html`<div class="footer">
        ${host.loadingMore ? html`<div role="status">Loading more</div>` : nothing}
        ${host.moreFailed ? html`<div role="alert">Could not load more items. <button @click=${() => host.loadMore()}>Retry</button></div>` : nothing}
        ${host.hasMore === false && host.rows.length && !host.loadingMore ? html`<div role="status">End of list</div>` : nothing}
        ${host.hasMore !== false && !host.loadingMore && !host.moreFailed && host.rows.length ? html`<button class="load-more" @click=${() => host.loadMore()}>${host.loadMoreTemplate ?? 'Load more'}</button>` : nothing}
      </div>`;
}

/** Renders the previous/next buttons of a virtualized window. */
export function renderViewportButtons(host: DataListHost) {
  return host.virtualize
    ? html`<button
          ?disabled=${host.viewportStart === 0}
          @click=${() => {
            host.viewportStart = Math.max(
              0,
              host.viewportStart - host.viewportCount,
            );
          }}
        >
          Previous items</button
        ><button
          ?disabled=${host.viewportStart + host.viewportCount >= (host.rangeMode ? (host.total ?? 0) : host.rows.length)}
          @click=${() => {
            host.viewportStart += host.viewportCount;
          }}
        >
          Next items
        </button>`
    : nothing;
}

/** Renders the layout toggle button group. */
export function renderLayoutToggle(host: DataListHost, layout: LayoutName) {
  return host.layoutToggle ? html`<div class="toggle" role="group" aria-label="Layout">${host.layoutToggle.options.map((option) => html`<button type="button" aria-pressed=${String(option === layout)} @click=${() => host.setLayout(option, 'user')}>${option}</button>`)}</div>` : nothing;
}

/** Renders the live-region announcers and status badges after the list. */
export function renderAnnouncers(host: DataListHost) {
  return html`${host.revalidating ? html`<span class="revalidating" role="status" aria-label="Refreshing in background"></span>` : nothing}
    <span class="sr-only" aria-live="polite">${host.announcement}</span>
    <span class="sr-only" aria-live="polite">${host.groupAnnouncement}</span>
    <span class="sr-only" aria-live="polite">${host.editAnnouncement}</span>
    <span class="sr-only" aria-live="polite" data-announcer
      >${host.liveText}</span
    >
    <span class="sr-only" aria-live="assertive">${host.liveAssertive}</span>
    ${helpView(host)} ${perfOverlayView(host)}
    ${undoToastView(host)}${conflictView(host)}${host.dirtyIndicator && host.isDirty ? html`<span class="dirty" role="status">Unsaved changes</span>` : nothing}
    <span class="sr-only" aria-live="polite"
      >${host.selectionAnnouncement}</span
    >`;
}
