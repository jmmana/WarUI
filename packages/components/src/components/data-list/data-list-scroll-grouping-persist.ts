import { html,nothing } from 'lit';
import type { DataListHost } from './data-list-host.js';
import { buildGroups,flatGroups,initialCollapsed,planGroups } from './grouping.js';
import { parsePagingState,serializePagingState,serializeScrollState } from './paging.js';
import type { WarDataListItem } from './types.js';
import { setGrouping } from './data-list-nodes-details.js';

/** Executes newItemsIndicator for WarDataList. */
export function newItemsIndicator(host: DataListHost) {
  if (!host.followOutput || host.atBottomState || host.unseen <= 0)
    return nothing;
  return html`<button
    type="button"
    class="new-items"
    @click=${() => {
      host.unseen = 0;
      host.scrollToBottom('smooth');
    }}
  >
    ${host.newItemsIndicatorTemplate?.(host.unseen) ?? `${host.unseen} new`}
  </button>`;
}

/** Executes warnGrouping for WarDataList. */
export function warnGrouping(host: DataListHost, message: string): void {
  if ((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV)
    console.warn(`WarDataList: ${message}`);
}

/** Executes groupActive for WarDataList. */
export function groupActive(host: DataListHost): boolean {
  const spec = host.groupBy;
  return Array.isArray(spec) ? spec.length > 0 : !!spec;
}

/** Executes treeActive for WarDataList. */
export function treeActive(host: DataListHost): boolean {
  return !!(host.treeChildren || host.treeParentField);
}

/** Executes markGrouping for WarDataList. */
export function handleMarkGrouping(host: DataListHost): void {
  host.dirty = true;
  host.forceAll = true;
  host.requestUpdate();
  setGrouping(host);
}

/** Executes groupItems for WarDataList. */
export function getGroupItems(host: DataListHost, base: WarDataListItem[]): WarDataListItem[] {
  const groups = buildGroups(base, {
    groupBy: host.groupBy,
    field: (item, name, index) => host.fieldAccessor(item, name, index),
    emptyLabel: host.emptyGroupLabel,
    order: host.groupOrder,
    comparator: host.groupComparator,
    itemComparator: host.itemComparator,
    emptyPosition: host.emptyGroupPosition,
    locale: host.groupLocale,
    collation: host.groupCollation,
    labelFor: host.groupHeaderLabel
      ? (key, field) => host.groupHeaderLabel?.(key, field)
      : undefined,
    warn: (message) => warnGrouping(host, message),
  });
  host.groupTree = groups;
  const flat = flatGroups(groups);
  const fresh = flat.filter((group) => !host.seenGroups.has(group.id));
  if (fresh.length) {
    const initial = initialCollapsed(groups, host.groupInitialCollapse);
    for (const group of fresh) {
      host.seenGroups.add(group.id);
      if (initial.has(group.id)) host.collapsedGroups.add(group.id);
    }
  }
  host.plan = planGroups(groups, host.collapsedGroups);
  const ids = groups.map((group) => group.id).join('|');
  if (ids !== host.lastGroupIds) {
    host.lastGroupIds = ids;
    host.event('groupsChange', {
      keys: groups.map((group) => group.key),
      groups: flat.map((group) => ({
        id: group.id,
        key: group.key,
        label: group.label,
        level: group.level,
        count: group.count,
      })),
    });
  }
  return host.plan
    .filter((entry) => entry.type === 'item')
    .map((entry) => base[(entry as { index: number }).index]!);
}

/** Executes serializeScrollState for WarDataList. */
export function handleSerializeScrollState(host: DataListHost): string {
  const { version, ...rest } = host.getScrollState();
  void version;
  return serializeScrollState(rest);
}

/** Executes serializePagingState for WarDataList. */
export function handleSerializePagingState(host: DataListHost): string {
  return serializePagingState(
    { page: host.page, pageSize: host.pageSize || undefined },
    host.pagingUrlSync?.paramNames,
  );
}

/** Executes applyPagingState for WarDataList. */
export function applyPagingState(host: DataListHost, query: string): void {
  const state = parsePagingState(query, host.pagingUrlSync?.paramNames, {
    pageSizes: host.pageSizeOptions,
  });
  if (state.pageSize) host.pageSize = state.pageSize;
  if (state.page) host.page = state.page;
  host.dirty = true;
  host.forceAll = true;
  host.requestUpdate();
  host.event('urlStateApplied', state);
}

/** Executes persistPaging for WarDataList. */
export function persistPaging(host: DataListHost): void {
  if (!host.pagingUrlSync || typeof history === 'undefined') return;
  try {
    const url = new URL(globalThis.location.href);
    const names = host.pagingUrlSync.paramNames ?? {};
    for (const name of [names.page ?? 'page', names.pageSize ?? 'pageSize'])
      url.searchParams.delete(name);
    const query = host.serializePagingState();
    for (const [key, value] of new URLSearchParams(query))
      url.searchParams.set(key, value);
    history[
      host.pagingUrlSync.historyMode === 'push' ? 'pushState' : 'replaceState'
    ](history.state, '', url);
  } catch {
    /* history may be unavailable */
  }
}

/** Computes atBottom for WarDataList. */
export function atBottom(host: DataListHost): boolean {
  return host.atBottomState;
}

/** Computes unseenCount for WarDataList. */
export function unseenCount(host: DataListHost): number {
  return host.unseen;
}

/** Executes trackBottom for WarDataList. */
export function trackBottom(host: DataListHost): void {
  const scroller = host.scroller();
  if (!scroller) return;
  const bottom =
    scroller.scrollHeight - (scroller.scrollTop + scroller.clientHeight) <=
    host.atBottomThreshold;
  if (bottom !== host.atBottomState) {
    host.atBottomState = bottom;
    if (bottom) host.unseen = 0;
    host.event('atBottomChange', { atBottom: bottom });
    host.requestUpdate();
  }
}

/** Executes followUpdated for WarDataList. */
export function followUpdated(host: DataListHost): void {
  const count = host.rows.length;
  const added = count - host.lastItemCount;
  host.lastItemCount = count;
  if (!host.followOutput || added <= 0 || host.lastItemCount === added)
    return;
  if (host.atBottomState)
    host.scrollToBottom(host.followOutput === 'smooth' ? 'smooth' : 'auto');
  else {
    host.unseen += added;
    host.requestUpdate();
  }
}
