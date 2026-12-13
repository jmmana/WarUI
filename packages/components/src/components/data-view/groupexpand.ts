import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type {
  WarDataViewGroupInfo,
  WarDataViewGroupOptions,
} from './grouping.js';

export interface WarDataViewGroupToggleDetail {
  /** Legacy single key (the group's identity). */
  key?: string;
  /** Legacy flag, the inverse of `expanded`. */
  collapsed?: boolean;
  keyPath?: string[];
  keyPaths?: string[][];
  expanded: boolean;
  source: 'user' | 'api';
}

interface ExpandHost {
  collapsedGroups: string[];
  expandedGroups?: string[];
  groupOptions?: WarDataViewGroupOptions;
  groupToggle?: (detail: WarDataViewGroupToggleDetail) => void;
  getGroups(): WarDataViewGroupInfo[];
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

/** Identity of a group from its key path. */
export const groupKeyOf = (keyPath: readonly string[]): string =>
  keyPath.length === 1 ? keyPath[0]! : JSON.stringify(keyPath);

const defaultExpanded = (
  options: WarDataViewGroupOptions | undefined,
  level: number,
): boolean => {
  const value = options?.groupsExpandedByDefault;
  return Array.isArray(value) ? (value[level] ?? true) : (value ?? true);
};

const explicitExpanded = new WeakMap<object, Set<string>>();
export const expandedSet = (host: object): Set<string> => {
  let set = explicitExpanded.get(host);
  if (!set) explicitExpanded.set(host, (set = new Set()));
  return set;
};

export function isGroupCollapsed(
  host: Pick<ExpandHost, 'collapsedGroups' | 'expandedGroups' | 'groupOptions'>,
  group: Pick<WarDataViewGroupInfo, 'key' | 'level'>,
): boolean {
  if (host.expandedGroups) return !host.expandedGroups.includes(group.key);
  if (host.collapsedGroups.includes(group.key)) return true;
  if (expandedSet(host).has(group.key)) return false;
  return !defaultExpanded(host.groupOptions, group.level);
}

/** Expands, collapses or toggles groups; one batched event for many groups. */
export function setGroupsExpanded(
  host: ExpandHost,
  targets: WarDataViewGroupInfo[],
  mode: boolean | 'toggle',
  source: 'user' | 'api',
): void {
  const changed: [WarDataViewGroupInfo, boolean][] = [];
  for (const group of targets) {
    const expanded = mode === 'toggle' ? isGroupCollapsed(host, group) : mode;
    if (expanded !== !isGroupCollapsed(host, group))
      changed.push([group, expanded]);
  }
  if (!changed.length) return;
  if (!host.expandedGroups) {
    const collapsed = new Set(host.collapsedGroups);
    const expandedKeys = expandedSet(host);
    for (const [group, expanded] of changed) {
      if (expanded) {
        collapsed.delete(group.key);
        expandedKeys.add(group.key);
      } else {
        collapsed.add(group.key);
        expandedKeys.delete(group.key);
      }
    }
    host.collapsedGroups = [...collapsed];
  }
  const single = changed.length === 1 ? changed[0]! : undefined;
  const detail: WarDataViewGroupToggleDetail = single
    ? {
        key: single[0].key,
        collapsed: !single[1],
        keyPath: single[0].keyPath,
        expanded: single[1],
        source,
      }
    : {
        keyPaths: changed.map(([g]) => g.keyPath),
        expanded: changed[0]![1],
        source,
      };
  dataViewFeatures.persistExpansion?.(host);
  host.groupToggle?.(detail);
  host.emit('group-toggle', detail);
  host.requestUpdate();
}

/** False when a click came from an interactive descendant of a custom header. */
export function isGroupToggleEvent(event: Event): boolean {
  const host = event.currentTarget as HTMLElement | null;
  const target = event.target as HTMLElement | null;
  const hit = target?.closest?.(
    'button, a, input, select, textarea, [role="button"]',
  );
  return !hit || hit === host;
}

registerDataViewFeatures({
  isGroupToggleEvent,
  isGroupCollapsed,
  setGroupsExpanded,
  groupKeyOf,
});
