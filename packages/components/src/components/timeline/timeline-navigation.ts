import { DAY, findConflicts, parseDate } from './timeline-core.js';
import type { WarTimelineOrientation } from './timeline-types.js';
import type { TimelineHost } from './timeline-host.js';
import type { WarTimeline } from './war-timeline.js';

/** Executes getState for WarTimeline. */
export function getState(host: TimelineHost) {
  return {
    count: host.items_.length,
    visible: host.visible().length,
    selected: [...host.selectedIds],
    zoom: host.zoom,
    issues: host.issues_.length,
    canUndo: host.canUndo,
    canRedo: host.canRedo,
  };
}

/** Executes diagnostics for WarTimeline. */
export function diagnostics(host: TimelineHost) {
  return {
    renders: host.renders,
    lastRenderMs: Math.round(host.renderTime * 10) / 10,
    domItems: host.renderRoot.querySelectorAll('[part~="item"]').length,
    issues: host.issues_,
    locale: host.resolvedLocale,
  };
}

/** Executes getStats for WarTimeline. */
export function getStats(host: TimelineHost) {
  const items = host.visible();
  const byType: Record<string, number> = {};
  for (const i of items) {
    const key = i.source.type ?? 'other';
    byType[key] = (byType[key] ?? 0) + 1;
  }
  const [from, to] = host.extent(items);
  return {
    count: items.length,
    ranges: items.filter((i) => i.end !== undefined).length,
    days: items.length ? Math.round((to - from) / DAY) : 0,
    conflicts: findConflicts(items).size,
    byType,
  };
}

/** Computes selectedIds for WarTimeline. */
export function selectedIds(host: TimelineHost): Set<string> {
  return new Set([...(host.selection ?? []), host.value].filter(Boolean));
}

/** Executes select for WarTimeline. */
export function select(host: TimelineHost, id: string, options: { toggle?: boolean } = {}): void {
  if (!host.selectable) return;
  if (host.multiSelect && options.toggle) {
    const next = host.selectedIds;
    if (next.has(id)) next.delete(id);
    else next.add(id);
    host.selection = [...next];
    host.value = next.has(id) ? id : (host.selection[0] ?? '');
  } else {
    host.selection = [];
    host.value = id;
  }
  host.record('select', { id, selected: [...host.selectedIds] });
  host.emit('value-change', host.value);
  if (host.announceChanges)
    host.announce(
      `${host.items_.find((i) => i.id === id)?.title} ${host.text.selected}`,
    );
}

/** Executes focus for WarTimeline. */
export function focus(host: TimelineHost, options?: FocusOptions): void {
  host.eventNode(host.value)?.focus(options);
}

/** Executes eventNode for WarTimeline. */
export function eventNode(host: TimelineHost, id = ''): HTMLElement | undefined {
  const all = [...host.renderRoot.querySelectorAll<HTMLElement>('[data-id]')];
  return all.find((n) => n.dataset['id'] === id) ?? all[0];
}

/** Computes scroller for WarTimeline. */
export function scroller(host: TimelineHost): HTMLElement | null {
  return host.renderRoot.querySelector('[part~="scroller"]');
}

/** Executes scrollToEvent for WarTimeline. */
export function scrollToEvent(host: TimelineHost, id: string): boolean {
  const node = host.eventNode(id);
  const box = host.scroller;
  if (!node || !box || node.dataset['id'] !== id) return false;
  const a = node.getBoundingClientRect();
  const b = box.getBoundingClientRect();
  box.scrollTop += a.top - b.top - 8;
  box.scrollLeft += a.left - b.left - 8;
  return true;
}

/** Executes scrollToDate for WarTimeline. */
export function scrollToDate(host: TimelineHost, date: string | number | Date): boolean {
  const time = parseDate(date);
  const items = host.visible();
  if (!Number.isFinite(time) || !items.length) return false;
  const nearest = items.reduce((a, b) =>
    Math.abs(b.start - time) < Math.abs(a.start - time) ? b : a,
  );
  return host.scrollToEvent(nearest.id);
}

/** Executes goToToday for WarTimeline. */
export function goToToday(host: TimelineHost): boolean {
  return host.scrollToDate(host.time);
}

/** Executes next for WarTimeline. */
export function next(host: TimelineHost, step = 1): void {
  const items = host.visible();
  const at = items.findIndex((i) => i.id === host.value);
  const item =
    items[Math.min(items.length - 1, Math.max(0, at + step))] ?? items[0];
  if (!item) return;
  host.select(item.id);
  void host.updateComplete.then(() => host.scrollToEvent(item.id));
}

/** Executes previous for WarTimeline. */
export function previous(host: TimelineHost): void {
  host.next(-1);
}

/** Executes zoomTo for WarTimeline. */
export function zoomTo(host: TimelineHost, zoom: number): void {
  const next = Math.min(host.maxZoom, Math.max(host.minZoom, zoom));
  if (next === host.zoom) return;
  host.zoom = next;
  host.record('zoom-change', { zoom: next });
}

/** Executes fit for WarTimeline. */
export function fit(host: TimelineHost): void {
  const box = host.scroller;
  const [from, to] = host.extent(host.visible());
  const size =
    host.orientation === 'horizontal' ? box?.clientWidth : box?.clientHeight;
  if (size) host.zoomTo((size - 24) / (((to - from) / DAY) * host.dayWidth));
}

/** Executes showDays for WarTimeline. */
export function showDays(host: TimelineHost, days: number): void {
  const size =
    (host.orientation === 'horizontal'
      ? host.scroller?.clientWidth
      : host.scroller?.clientHeight) || 600;
  host.zoomTo(size / (days * host.dayWidth));
}

/** Executes getViewState for WarTimeline. */
export function getViewState(host: TimelineHost): string {
  const box = host.scroller;
  return btoa(
    encodeURIComponent(
      JSON.stringify({
        z: host.zoom,
        v: host.value,
        s: host.search,
        o: host.orientation,
        x: box?.scrollLeft ?? 0,
        y: box?.scrollTop ?? 0,
      }),
    ),
  );
}

/** Executes setViewState for WarTimeline. */
export function setViewState(host: TimelineHost, state: string): boolean {
  try {
    const view = JSON.parse(decodeURIComponent(atob(state))) as {
      z: number;
      v: string;
      s: string;
      o: WarTimelineOrientation;
      x: number;
      y: number;
    };
    host.zoom = view.z;
    host.value = view.v;
    host.search = view.s;
    host.orientation = view.o;
    void host.updateComplete.then(() => {
      const box = host.scroller;
      if (box) {
        box.scrollLeft = view.x;
        box.scrollTop = view.y;
      }
    });
    return true;
  } catch {
    return false;
  }
}

/** Executes exportTokens for WarTimeline. */
export function exportTokens(host: TimelineHost): Record<string, string> {
  const style = host.ownerDocument.defaultView!.getComputedStyle(host);
  return Object.fromEntries(
    [
      '--war-color-primary',
      '--war-color-surface',
      '--war-color-on-surface',
      '--war-timeline-gap',
      '--war-timeline-marker-size',
      '--war-timeline-line-color',
    ].map((name) => [name, style.getPropertyValue(name).trim()]),
  );
}
