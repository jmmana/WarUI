import { html, nothing } from 'lit';
import { buildItems } from './timeline-core.js';
import type { TimelineHost } from './timeline-host.js';

type Items = ReturnType<TimelineHost['visible']>;

/** Text of the elements named by an id list attribute, joined by spaces. */
export function getReferencedText(
  host: TimelineHost,
  names: string | null,
): string {
  return (names ?? '')
    .split(/\s+/)
    .map(
      (id) =>
        id &&
        (host.getRootNode() as Document)
          .getElementById?.(id)
          ?.textContent?.trim(),
    )
    .filter(Boolean)
    .join(' ');
}

/** Error, loading or empty state; `nothing` when there is something to show. */
function renderState(host: TimelineHost, items: Items) {
  const t = host.text;
  const failure = host.error || host.failure;
  if (failure)
    return html`<div part="state" role="alert">
      ${t.error}: ${failure}
      <button type="button" @click=${() => host.retry()}>${t.retry}</button>
    </div>`;
  if (host.loading && !items.length)
    return html`<div part="state" role="status">
      <slot name="loading">${t.loading}</slot>
    </div>`;
  return !items.length
    ? html`<div part="state"><slot name="empty">${t.empty}</slot></div>`
    : nothing;
}

/** The state, the data table, or the scrolling canvas with its overview. */
export function renderMain(host: TimelineHost, items: Items) {
  const state = renderState(host, items);
  if (state !== nothing) return state;
  if (host.dataTable) return host.renderFeature('table', items);
  return html`<div
      part="scroller"
      class=${host.animation ? 'animate' : ''}
      @scroll=${host.onScroll}
      @pointerdown=${host.onPointerDown}
      @pointermove=${host.onPointerMove}
      @pointerup=${host.onPointerUp}
      @pointercancel=${host.onPointerUp}
      @wheel=${(event: WheelEvent) => {
        if (!host.scaled || !(event.ctrlKey || event.metaKey)) return;
        event.preventDefault();
        host.zoomTo(host.zoom * (event.deltaY < 0 ? 1.2 : 1 / 1.2));
      }}
    >
      ${host.canvas(items)}
    </div>
    ${host.overview ? host.renderFeature('overview', items) : nothing}`;
}

/** Zoom buttons, shown when the timeline is scaled. */
function renderZoomButtons(host: TimelineHost) {
  const t = host.text;
  return html`<button
      type="button"
      @click=${() => host.zoomTo(host.zoom * 1.5)}
    >
      ${t.zoomIn}
    </button>
    <button type="button" @click=${() => host.zoomTo(host.zoom / 1.5)}>
      ${t.zoomOut}
    </button>
    <button type="button" @click=${() => host.fit()}>${t.fit}</button>`;
}

/** Search box, zoom buttons, today button and range presets. */
export function renderToolbar(host: TimelineHost) {
  if (!host.toolbar) return nothing;
  const t = host.text;
  return html`<div part="toolbar">
    <input
      type="search"
      aria-label=${t.search}
      placeholder=${t.search}
      .value=${host.search}
      @input=${(e: Event) => (host.search = (e.target as HTMLInputElement).value)}
    />
    ${host.scaled ? renderZoomButtons(host) : nothing}
    <button type="button" @click=${() => host.goToToday()}>${t.today}</button>
    ${(host.presets ?? []).map((p) => html`<button type="button" @click=${() => host.showDays(p.days)}>${p.label}</button>`)}
  </div>`;
}

/** Count of events and totals by type. */
export function renderStats(host: TimelineHost, items: Items) {
  if (!host.showStats) return nothing;
  return html`<div part="stats">
    ${host.plural(items.length)} ·
    ${Object.entries(host.getStats().byType)
      .map(([k, v]) => `${k}: ${host.number(v)}`)
      .join(' · ')}
  </div>`;
}

/** Second timeline shown under the main one. */
export function renderCompare(host: TimelineHost) {
  if (!host.compare) return nothing;
  return html`<div part="compare">
    <div part="lane-title">${host.compareLabel}</div>
    <div part="canvas">
      ${host.evenList(buildItems(host.compare).items, () => [])}
    </div>
  </div>`;
}

/** Context menu of one event. */
export function renderMenu(host: TimelineHost) {
  const menuItem = host.items_.find((i) => i.id === host.menu);
  if (!menuItem) return nothing;
  return html`<div part="panel menu" role="menu" aria-label=${menuItem.title}>
    ${host.contextActions().map(
      (action) =>
        html`<button
          type="button"
          role="menuitem"
          @click=${() => {
            host.menu = '';
            if (action.id === 'remove') host.removeEvent(menuItem.id);
            else if (action.id === 'edit') host.editing = menuItem.id;
            host.record('action', {
              id: menuItem.id,
              action: action.id,
            });
          }}
        >
          ${action.label}
        </button>`,
    )}
    <button type="button" role="menuitem" @click=${() => (host.menu = '')}>
      ${host.text.close}
    </button>
  </div>`;
}
