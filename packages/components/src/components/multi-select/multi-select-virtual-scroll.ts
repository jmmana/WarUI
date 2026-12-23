import type { MultiSelectGroupLayoutRow } from './ms-nested.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { multiSelectGroupOffsets } from './ms-nested.js';
import { multiSelectRange } from './ms-scroll.js';
import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import { pointerAllowed } from './multi-select-pointer.js';

/** Executes paintTo for WarMultiSelect. */
export function renderTo(host: MultiSelectHost, to: number): void {
  const drag = host.drag;
  if (!drag) return;
  const wanted = new Set(
    multiSelectRange(drag.start, to, host.results.length).filter(
      (i) => !host.results[i]?.disabled,
    ),
  );
  for (const [i, was] of [...drag.painted]) {
    if (wanted.has(i)) continue;
    const o = host.results[i];
    if (o) {
      const v = host.optionModel.committedOf(o);
      if (was) host.model.select(v, 'select');
      else host.model.deselect(v, 'deselect');
    }
    drag.painted.delete(i);
  }
  const fresh = [...wanted].filter((i) => !drag.painted.has(i));
  const first = host.results[drag.start];
  if (first && !pointerAllowed(host, first, 'drag', drag.state, [...wanted]))
    return;
  for (const i of fresh) {
    const o = host.results[i];
    if (!o) continue;
    const v = host.optionModel.committedOf(o);
    drag.painted.set(i, host.model.has(v));
    host.labelCache.set(v, o.label);
    if (drag.state) host.model.select(v, 'select');
    else host.model.deselect(v, 'deselect');
  }
  host.requestUpdate();
}

/** Computes virtualActive for WarMultiSelect. */
export function virtualActive(host: MultiSelectHost): boolean {
  return host.virtualScroll && !host.groupRows;
}

/** Computes virtualGroups for WarMultiSelect. */
export function virtualGroups(host: MultiSelectHost): boolean {
  return host.virtualScroll && Boolean(host.groupRows);
}

/** Executes axis for WarMultiSelect. */
export function axis(host: MultiSelectHost): VirtualAxis {
  const height = Math.max(
    1,
    Math.floor(host.estimatedOptionHeight ?? host.itemHeight) || 32,
  );
  const overscan = Math.max(0, Math.floor(host.overscan) || 0);
  const key = `${host.results.length}|${height}|${overscan}`;
  if (host.measureOptions && host.axisCache?.key === key)
    return host.axisCache.axis;
  const axis = new VirtualAxis({
    count: host.results.length,
    estimate: height,
    overscan: overscan * height,
  });
  host.axisCache = host.measureOptions ? { key, axis } : undefined;
  return axis;
}

/** Executes measureOption for WarMultiSelect. */
export function measureOption(host: MultiSelectHost, index: number, size: number): void {
  if (!host.measureOptions || index < 0 || index >= host.results.length)
    return;
  if (!(size > 0) || !Number.isFinite(size)) return;
  const axis = host.axis();
  const before = axis.totalSize;
  const next = axis.measure(index, size, host.listScroll, host.listHeight);
  // Re-render only when the measurement changed something: `updated()` measures the visible
  // rows after every render, so an unconditional requestUpdate() here re-renders forever.
  let changed = axis.totalSize !== before;
  if (next !== host.listScroll) {
    host.listScroll = next;
    const list = host.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (list) list.scrollTop = next;
    changed = true;
  }
  if (changed) host.requestUpdate();
}

/** Executes measureRendered for WarMultiSelect. */
export function measureRendered(host: MultiSelectHost): void {
  if (!host.virtualActive || !host.measureOptions) return;
  const win = host.renderRoot.querySelector('[part=window]');
  if (!win) return;
  const { visible } = host.axis().visibleRange(
    host.listScroll,
    host.listHeight,
  );
  const fn = host.optionHeight;
  if (fn) {
    for (let i = visible.start; i < visible.end; i++) {
      const o = host.results[i];
      const h = o ? fn(o.label, i) : 0;
      if (h > 0 && Number.isFinite(h)) host.measureOption(i, h);
    }
    return;
  }
  [...win.children].forEach((row, i) => {
    const size = row.getBoundingClientRect().height;
    if (size > 0) host.measureOption(visible.start + i, size);
  });
}

/** Handles onScroll callback for WarMultiSelect. */
export function handleScroll(host: MultiSelectHost, event: Event): void {
  checkScrollEnd(host);
  if (!host.virtualActive && !host.virtualGroups) return;
  host.listScroll = (event.target as HTMLElement).scrollTop;
  if (host.hasMore) {
    const { visible } = host.axis().visibleRange(
      host.listScroll,
      host.listHeight,
    );
    host.checkLoadMore(visible.end);
  }
}

/** Executes scrollToOption for WarMultiSelect. */
export function scrollToOption(host: MultiSelectHost, target: unknown, align: 'start' | 'center' | 'end' | 'nearest' = 'nearest',): Promise<boolean> {
  const index =
    typeof target === 'number' && !host.optionModel.find(target)
      ? target
      : host.results.findIndex((o) =>
          Object.is(host.optionModel.committedOf(o), target),
        );
  if (index < 0 || index >= host.results.length)
    return Promise.resolve(false);
  host.tracker.setActiveIndex(index);
  if (host.virtualActive) {
    const list = host.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (list) {
      const top = host.axis().scrollToIndex(
        index,
        align,
        list.scrollTop,
        host.listHeight,
      );
      list.scrollTop = top;
      host.listScroll = top;
    }
  }
  host.requestUpdate();
  return host.updateComplete.then(() => true);
}

/** Executes afterOpenScroll for WarMultiSelect. */
export function afterOpenScroll(host: MultiSelectHost): void {
  void host.updateComplete.then(() => {
    if (host.restoreScroll && host.savedScroll) {
      const saved = host.savedScroll;
      const list =
        host.renderRoot.querySelector<HTMLElement>('[part=listbox]');
      if (list) list.scrollTop = saved.top;
      host.listScroll = saved.top;
      if (saved.index >= 0) host.tracker.setActiveIndex(saved.index);
      return;
    }
    if (host.scrollOnOpen === 'none') return;
    const sel = host.model.values;
    const pick = host.scrollOnOpen === 'first' ? sel[0] : sel[sel.length - 1];
    if (pick !== undefined) void host.scrollToOption(pick, 'start');
  });
}

/** Executes revealActive for WarMultiSelect. */
export function revealActive(host: MultiSelectHost): void {
  if (!host.virtualActive || host.tracker.index < 0) return;
  const list = host.renderRoot.querySelector<HTMLElement>('[part=listbox]');
  if (!list) return;
  const top = host.axis().scrollToIndex(
    host.tracker.index,
    'nearest',
    list.scrollTop,
    host.listHeight,
  );
  if (top !== list.scrollTop) list.scrollTop = top;
  host.listScroll = top;
}

/** Executes groupOffsets for WarMultiSelect. */
export function groupOffsets(host: MultiSelectHost): ReadonlyMap<string, number> {
  const rows: MultiSelectGroupLayoutRow[] = [];
  for (const r of host.groupRows ?? []) {
    if (r.type === 'header') rows.push({ type: 'header', key: r.key });
    else if (r.type === 'option') rows.push({ type: 'option', key: '' });
  }
  return multiSelectGroupOffsets(
    rows,
    host.itemHeight,
    host.groupHeaderHeight,
  );
}

/** Executes scrollToGroup for WarMultiSelect. */
export function scrollToGroup(host: MultiSelectHost, key: string): boolean {
  const top = host.groupOffsets().get(key);
  if (top === undefined) return false;
  const list = host.shadowRoot?.querySelector('[part=listbox]');
  if (list) list.scrollTop = top;
  host.listScroll = top;
  return true;
}

/** Executes checkScrollEnd for WarMultiSelect. */
export function checkScrollEnd(host: MultiSelectHost): void {
  const list = host.renderRoot.querySelector<HTMLElement>('[part=listbox]');
  if (!list) return;
  const left = list.scrollHeight - list.scrollTop - list.clientHeight;
  const loaded = host.results.length;
  if (left <= host.scrollEndThreshold && host.lastScrollEnd !== loaded) {
    host.lastScrollEnd = loaded;
    host.emit('scroll-end', { loadedCount: loaded });
  }
}
