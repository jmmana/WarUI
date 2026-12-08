import { serializeState, stateEquals, type GridStateSnapshot, type StateKit, type StateSlice } from './grid-state-kit.js';
import { redactState, type PrivacyPolicy } from './state-privacy.js';
import type { StateStorageAdapter } from './state-storage.js';

export type ViewScope = 'personal' | 'team' | 'global';
export const viewScopeOrder: readonly ViewScope[] = ['personal', 'team', 'global'];
export type ViewErrorCode = 'VIEW_NAME_TAKEN' | 'VIEW_NAME_INVALID' | 'VIEW_NOT_FOUND' | 'VIEW_READ_ONLY' | 'VIEW_FORBIDDEN';

export class ViewError extends Error {
  readonly code: ViewErrorCode;
  constructor(code: ViewErrorCode, message: string) { super(message); this.name = 'ViewError'; this.code = code; }
}

export interface SavedViewRecord {
  readonly id: string;
  readonly name: string;
  readonly scope: ViewScope;
  readonly owner: string;
  readonly readOnly: boolean;
  readonly slices: readonly StateSlice[];
  readonly state: GridStateSnapshot;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly copiedFrom?: string;
  readonly isDefault: boolean;
}

export interface ViewsOptions {
  readonly kit: StateKit;
  readonly adapter: StateStorageAdapter;
  readonly storageKey?: string;
  readonly owner?: string;
  readonly maxNameLength?: number;
  /** Return false to forbid updating or removing a view. */
  readonly canEditView?: (view: SavedViewRecord, owner: string) => boolean;
  /** Scoped views pass through this policy before being published. */
  readonly privacy?: PrivacyPolicy;
  readonly newId?: () => string;
  readonly now?: () => Date;
}

export interface Views {
  load(): Promise<void>;
  list(): readonly SavedViewRecord[];
  create(name: string, options?: { readonly include?: readonly StateSlice[]; readonly scope?: ViewScope; readonly readOnly?: boolean }): Promise<SavedViewRecord>;
  update(id: string): Promise<SavedViewRecord>;
  rename(id: string, name: string): Promise<SavedViewRecord>;
  duplicate(id: string): Promise<SavedViewRecord>;
  copy(id: string): Promise<SavedViewRecord>;
  publish(id: string, scope: ViewScope): Promise<SavedViewRecord>;
  remove(id: string): Promise<void>;
  setDefault(id: string): Promise<void>;
  apply(id: string): void;
  applyDefault(): boolean;
  getAppliedId(): string | undefined;
  /** True when the grid differs from the applied view, for the modified marker. */
  isModified(): boolean;
  onViewsChange(listener: () => void): () => void;
}

export function createViews(options: ViewsOptions): Views {
  const { kit, adapter } = options;
  const key = options.storageKey ?? 'views';
  const owner = options.owner ?? 'me';
  const max = options.maxNameLength ?? 60;
  const now = options.now ?? (() => new Date());
  let counter = 0;
  const newId = options.newId ?? (() => `v${Date.now().toString(36)}${(counter++).toString(36)}`);
  let items: SavedViewRecord[] = [];
  let applied: string | undefined;
  const listeners = new Set<() => void>();
  const sorted = () => [...items].sort((a, b) => viewScopeOrder.indexOf(a.scope) - viewScopeOrder.indexOf(b.scope) || a.name.localeCompare(b.name));

  const persist = async () => {
    await adapter.save(key, JSON.stringify(items));
    for (const l of listeners) l();
  };
  const find = (id: string) => {
    const v = items.find((x) => x.id === id);
    if (!v) throw new ViewError('VIEW_NOT_FOUND', `view ${id} does not exist`);
    return v;
  };
  const checkName = (name: string, except?: string) => {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > max) throw new ViewError('VIEW_NAME_INVALID', `names must be 1 to ${max} characters`);
    if (items.some((v) => v.id !== except && v.name.toLowerCase() === trimmed.toLowerCase())) throw new ViewError('VIEW_NAME_TAKEN', 'a view with that name already exists');
    return trimmed;
  };
  const editable = (v: SavedViewRecord) => {
    if (v.readOnly) throw new ViewError('VIEW_READ_ONLY', 'read-only views cannot be changed');
    if (options.canEditView && !options.canEditView(v, owner)) throw new ViewError('VIEW_FORBIDDEN', 'you may not edit this view');
  };
  const captureState = (slices: readonly StateSlice[], scope: ViewScope): GridStateSnapshot => {
    const state = kit.getState({ include: slices });
    return scope !== 'personal' && options.privacy ? redactState(state, options.privacy, 'view') : state;
  };
  const replace = (v: SavedViewRecord) => { items = items.map((x) => (x.id === v.id ? v : x)); return v; };

  return {
    async load() {
      const text = await adapter.load(key);
      items = text ? (JSON.parse(text) as SavedViewRecord[]) : [];
      for (const l of listeners) l();
    },
    list: sorted,
    async create(name, o = {}) {
      const slices = o.include ?? (['columns', 'sort', 'filter', 'grouping'] as StateSlice[]);
      const scope = o.scope ?? 'personal';
      const stamp = now().toISOString();
      const view: SavedViewRecord = { id: newId(), name: checkName(name), scope, owner, readOnly: o.readOnly ?? false, slices, state: captureState(slices, scope), createdAt: stamp, updatedAt: stamp, isDefault: false };
      items = [...items, view];
      applied = view.id;
      await persist();
      return view;
    },
    async update(id) {
      const v = find(id);
      editable(v);
      const next = replace({ ...v, state: captureState(v.slices, v.scope), updatedAt: now().toISOString() });
      await persist();
      return next;
    },
    async rename(id, name) {
      const v = find(id);
      editable(v);
      const next = replace({ ...v, name: checkName(name, id), updatedAt: now().toISOString() });
      await persist();
      return next;
    },
    async duplicate(id) {
      const v = find(id);
      let n = 2;
      let name = `${v.name} (${n})`;
      while (items.some((x) => x.name.toLowerCase() === name.toLowerCase())) name = `${v.name} (${++n})`;
      const copy: SavedViewRecord = { ...v, id: newId(), name: checkName(name), isDefault: false, copiedFrom: v.id, createdAt: now().toISOString(), updatedAt: now().toISOString() };
      items = [...items, copy];
      await persist();
      return copy;
    },
    async copy(id) {
      const v = find(id);
      let name = `${v.name} (copy)`;
      let n = 2;
      while (items.some((x) => x.name.toLowerCase() === name.toLowerCase())) name = `${v.name} (copy ${n++})`;
      const copy: SavedViewRecord = { ...v, id: newId(), name, scope: 'personal', owner, readOnly: false, isDefault: false, copiedFrom: v.id, createdAt: now().toISOString(), updatedAt: now().toISOString() };
      items = [...items, copy];
      await persist();
      return copy;
    },
    async publish(id, scope) {
      const v = find(id);
      editable(v);
      const state = scope !== 'personal' && options.privacy ? redactState(v.state, options.privacy, 'view') : v.state;
      const next = replace({ ...v, scope, state, updatedAt: now().toISOString() });
      await persist();
      return next;
    },
    async remove(id) {
      const v = find(id);
      editable(v);
      items = items.filter((x) => x.id !== id);
      if (applied === id) applied = undefined;
      await persist();
    },
    async setDefault(id) {
      find(id);
      items = items.map((v) => ({ ...v, isDefault: v.id === id }));
      await persist();
    },
    apply(id) {
      const v = find(id);
      kit.setState(v.state, { include: v.slices, mode: 'merge', source: 'view' });
      applied = id;
      for (const l of listeners) l();
    },
    applyDefault() {
      const d = items.find((v) => v.isDefault);
      if (!d) return false;
      this.apply(d.id);
      return true;
    },
    getAppliedId: () => applied,
    isModified() {
      const v = items.find((x) => x.id === applied);
      if (!v) return false;
      return serializeState(kit.getState({ include: v.slices })) !== serializeState(v.state) && !stateEquals(kit.getState({ include: v.slices }), v.state);
    },
    onViewsChange(l) { listeners.add(l); return () => listeners.delete(l); },
  };
}
