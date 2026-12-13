import { registerDataViewFeatures } from './features.js';
import { expandedSet } from './groupexpand.js';
import type {
  WarDataViewGroupInfo,
  WarDataViewGroupOptions,
} from './grouping.js';

export interface WarDataViewSearchResultSummary {
  query: string;
  matches: number;
  groups: number;
}

interface SearchHost extends HTMLElement {
  searchText: string;
  collapsedGroups: string[];
  expandedGroups?: string[];
  groupOptions?: WarDataViewGroupOptions;
  getGroups(): WarDataViewGroupInfo[];
  emit(name: string, detail: unknown): void;
}

interface Snapshot {
  collapsed: string[];
  expanded: string[];
}

const snapshots = new WeakMap<object, Snapshot>();
const lastSummary = new WeakMap<object, string>();

/** True while the search has temporarily expanded groups, so persistence skips it. */
export const isAutoExpanded = (host: object): boolean => snapshots.has(host);

/** Runs after each render: auto-expands during a search and reports results. */
export function syncSearchGroups(host: SearchHost): void {
  const options = host.groupOptions;
  const query = host.searchText.trim();
  const groups = host.getGroups();
  const leaves = groups.filter((g) => g.level === 0);
  const summary = query
    ? {
        query,
        matches: leaves.reduce((n, g) => n + g.count, 0),
        groups: groups.length,
      }
    : undefined;
  const signature = summary ? JSON.stringify(summary) : '';
  if (summary && lastSummary.get(host) !== signature)
    host.emit('search-result-summary', summary);
  lastSummary.set(host, signature);
  if (query && options?.autoExpandOnSearch && !snapshots.has(host)) {
    snapshots.set(host, {
      collapsed: [...host.collapsedGroups],
      expanded: [...expandedSet(host)],
    });
    host.collapsedGroups = [];
    const open = expandedSet(host);
    for (const g of groups) open.add(g.key);
    (host as unknown as { requestUpdate(): void }).requestUpdate();
  } else if (
    !query &&
    snapshots.has(host) &&
    options?.restoreExpansionOnClear !== false
  ) {
    const saved = snapshots.get(host)!;
    snapshots.delete(host);
    host.collapsedGroups = saved.collapsed;
    const open = expandedSet(host);
    open.clear();
    for (const key of saved.expanded) open.add(key);
    (host as unknown as { requestUpdate(): void }).requestUpdate();
  } else if (!query && snapshots.has(host)) snapshots.delete(host);
}

registerDataViewFeatures({ syncSearchGroups, isAutoExpanded });
