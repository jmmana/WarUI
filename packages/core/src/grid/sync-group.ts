import type { GridApi } from './create-grid.js';

export interface FilterBridge {
  get(): Readonly<Record<string, unknown>>;
  set(model: Readonly<Record<string, unknown>>): void;
  /** Subscribe to local filter changes. */
  onChange(listener: () => void): () => void;
}

export interface SyncOptions {
  readonly scroll?: boolean;
  readonly selection?: boolean;
  readonly filter?: boolean;
}

export type SyncSource = 'user' | 'sync';
export type SyncEvent =
  | { readonly type: 'scrollChanged'; readonly gridId: string; readonly source: SyncSource; readonly anchorRowId: string | undefined }
  | { readonly type: 'selectionChanged'; readonly gridId: string; readonly source: SyncSource; readonly rowIds: readonly string[] }
  | { readonly type: 'filterChanged'; readonly gridId: string; readonly source: SyncSource; readonly model: Readonly<Record<string, unknown>> }
  | { readonly type: 'syncWarning'; readonly gridId: string; readonly message: string }
  | { readonly type: 'syncGroupChanged'; readonly gridId: string; readonly members: readonly string[] };

export interface JoinOptions {
  readonly gridId: string;
  readonly syncOptions?: SyncOptions;
  /** 'rowKey' aligns peers by row id; 'pixel' also follows the anchor, with the same row key (core scrolls by anchor row). */
  readonly scrollSyncMode?: 'pixel' | 'rowKey';
  /** Ordered row ids of this grid; used to align to the nearest following key. */
  readonly getRowIds?: () => readonly string[];
  /** Maps this grid's selected id to ids in the target grid (one-to-many allowed). Default: identity. */
  readonly selectionKeyMap?: (rowId: string, targetGridId: string) => readonly string[];
  readonly selectionSyncDirection?: 'both' | 'send' | 'receive';
  readonly filterBridge?: FilterBridge;
  /** Local field to peer field. */
  readonly filterFieldMap?: Readonly<Record<string, Readonly<Record<string, string>>>> | ((targetGridId: string) => Readonly<Record<string, string>>);
  /** Default true: unmapped filter fields are dropped silently. When false they emit syncWarning. */
  readonly ignoreUnmapped?: boolean;
}

interface Member<TRow extends object = object> extends JoinOptions {
  readonly grid: GridApi<TRow>;
  readonly leave: () => void;
}

export interface SyncGroups {
  joinSyncGroup<TRow extends object>(grid: GridApi<TRow>, group: string, options: JoinOptions): { leave(): void };
  leaveSyncGroup(group: string, gridId: string): boolean;
  members(group: string): readonly string[];
  onSyncEvent(listener: (event: SyncEvent) => void): () => void;
}

export function createSyncGroups(): SyncGroups {
  const groups = new Map<string, Map<string, Member>>();
  const listeners = new Set<(e: SyncEvent) => void>();
  const emit = (e: SyncEvent) => { for (const l of listeners) l(e); };
  /** Re-entrancy guard: a propagated change never propagates again. */
  let applying = false;
  const peers = (group: string, from: string) => [...(groups.get(group)?.values() ?? [])].filter((m) => m.gridId !== from);
  const on = (opts: SyncOptions | undefined, aspect: keyof SyncOptions) => opts?.[aspect] !== false;

  return {
    joinSyncGroup(grid, group, options) {
      const members = groups.get(group) ?? new Map<string, Member>();
      groups.set(group, members);
      if (members.has(options.gridId)) throw new RangeError(`gridId "${options.gridId}" is already in group "${group}"`);
      const offs: (() => void)[] = [];
      const self: Member = { ...(options), grid: grid as unknown as GridApi<object>, leave: () => {} };

      if (on(options.syncOptions, 'selection') && options.selectionSyncDirection !== 'receive')
        offs.push(grid.on('selectionChanged', ({ rowIds }) => {
          if (applying) return;
          emit({ type: 'selectionChanged', gridId: options.gridId, source: 'user', rowIds });
          applying = true;
          try {
            for (const peer of peers(group, options.gridId)) {
              if (!on(peer.syncOptions, 'selection') || peer.selectionSyncDirection === 'send') continue;
              const mapped = [...new Set(rowIds.flatMap((id) => options.selectionKeyMap?.(id, peer.gridId) ?? [id]))].filter((id) => peer.grid.getRowById(id) !== undefined);
              peer.grid.setSelection(mapped);
              emit({ type: 'selectionChanged', gridId: peer.gridId, source: 'sync', rowIds: mapped });
            }
          } finally { applying = false; }
        }));

      if (on(options.syncOptions, 'scroll'))
        offs.push(grid.on('viewport:changed', (v) => {
          if (applying) return;
          emit({ type: 'scrollChanged', gridId: options.gridId, source: 'user', anchorRowId: v.anchorRowId });
          if (v.anchorRowId === undefined) return;
          applying = true;
          try {
            for (const peer of peers(group, options.gridId)) {
              if (!on(peer.syncOptions, 'scroll')) continue;
              let target: string | undefined = v.anchorRowId;
              if (peer.grid.getRowById(target) === undefined) {
                // Align to the nearest following key that the peer has.
                const own = options.getRowIds?.() ?? [];
                const after = own.slice(own.indexOf(v.anchorRowId) + 1);
                target = after.find((id) => peer.grid.getRowById(id) !== undefined);
              }
              if (target !== undefined && peer.grid.scrollToRow(target, 'start')) emit({ type: 'scrollChanged', gridId: peer.gridId, source: 'sync', anchorRowId: target });
            }
          } finally { applying = false; }
        }));

      if (on(options.syncOptions, 'filter') && options.filterBridge)
        offs.push(options.filterBridge.onChange(() => {
          if (applying) return;
          const model = options.filterBridge?.get() ?? {};
          emit({ type: 'filterChanged', gridId: options.gridId, source: 'user', model });
          applying = true;
          try {
            for (const peer of peers(group, options.gridId)) {
              if (!on(peer.syncOptions, 'filter') || !peer.filterBridge) continue;
              const map = typeof options.filterFieldMap === 'function' ? options.filterFieldMap(peer.gridId) : options.filterFieldMap?.[peer.gridId] ?? {};
              const translated: Record<string, unknown> = {};
              for (const [field, value] of Object.entries(model)) {
                const to = map[field];
                if (to === undefined) { if (options.ignoreUnmapped === false) emit({ type: 'syncWarning', gridId: options.gridId, message: `filter on "${field}" has no mapping for ${peer.gridId}` }); continue; }
                translated[to] = value;
              }
              peer.filterBridge.set(translated);
              emit({ type: 'filterChanged', gridId: peer.gridId, source: 'sync', model: translated });
            }
          } finally { applying = false; }
        }));

      const leave = () => {
        for (const off of offs.splice(0)) off();
        members.delete(options.gridId);
        emit({ type: 'syncGroupChanged', gridId: options.gridId, members: [...members.keys()] });
      };
      (self as { leave: () => void }).leave = leave;
      members.set(options.gridId, self);
      emit({ type: 'syncGroupChanged', gridId: options.gridId, members: [...members.keys()] });
      return { leave };
    },
    leaveSyncGroup(group, gridId) {
      const m = groups.get(group)?.get(gridId);
      if (!m) return false;
      m.leave();
      return true;
    },
    members: (group) => [...(groups.get(group)?.keys() ?? [])],
    onSyncEvent(l) { listeners.add(l); return () => listeners.delete(l); },
  };
}
