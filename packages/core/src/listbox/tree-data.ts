import { isDevelopment } from './dev.js';
import { getPath } from './options.js';

/** Identity of a node. Keys are compared as strings, so `1` and `'1'` name the same node. */
export type TreeDataKey = string | number;

/** `key` takes identity from the resolved key; `reference` from the object reference. */
export type TreeDataIdentity = 'key' | 'reference';

/** View state kept per node as a set. */
export type TreeDataFlag = 'expanded' | 'selected' | 'checked';

export type TreeDataStateKind = TreeDataFlag | 'focused' | 'scrollAnchor';

export type TreeDataFocusVia =
  | 'nextSibling'
  | 'previousSibling'
  | 'parent'
  | 'none';

/** Which view state survives a data change. Omitted entries default to `true`. */
export interface TreeDataPreserve {
  expansion?: boolean;
  selection?: boolean;
  checked?: boolean;
  focus?: boolean;
  scroll?: boolean;
}

export interface TreeDataMove {
  key: TreeDataKey;
  fromParent: TreeDataKey | undefined;
  toParent: TreeDataKey | undefined;
}

export interface TreeDataFocusMove {
  from: TreeDataKey;
  to: TreeDataKey | undefined;
  via: TreeDataFocusVia;
}

/** Diff summary delivered once per data assignment. */
export interface TreeDataChange {
  added: TreeDataKey[];
  removed: TreeDataKey[];
  moved: TreeDataMove[];
  /**
   * Nodes whose item changed: a new reference in immutable mode, different content in deep
   * mode. Ancestors of a changed node are included because their subtree changed.
   */
  updated: TreeDataKey[];
  /** Keys whose view state was discarded (removed nodes, or categories not preserved). */
  stateDropped: TreeDataKey[];
  /** Set when the focused node was removed. */
  focus: TreeDataFocusMove | undefined;
  /** Polite live-region text for a focus move. */
  announcement: string | undefined;
  /** Focused key after the change, for `aria-activedescendant`. */
  activeDescendant: TreeDataKey | undefined;
  /** Scroll anchor after the change. The view keeps it within one row. */
  scrollAnchor: TreeDataKey | undefined;
  /** Nodes whose key and children were evaluated. */
  visited: number;
  /** Nodes reused without evaluation (immutable mode). */
  skipped: number;
  immutable: boolean;
}

export interface TreeDataStateChange {
  kind: TreeDataStateKind;
  reason: 'api' | 'data';
  keys: TreeDataKey[];
}

export interface TreeDataConfig<T extends object> {
  /** Field path or function giving the key. Required unless `nodeIdentity` is `reference`. */
  key?: string | ((item: T) => TreeDataKey);
  /** Field path or function giving the children. Default `'children'`. */
  children?: string | ((item: T) => readonly T[] | undefined);
  /** Used for announcements. Defaults to the key. */
  label?: string | ((item: T) => string);
  /**
   * `true`: an unchanged item reference means an unchanged subtree and it is not evaluated.
   * Mutating data in place is unsupported. `false` (default): everything is compared deeply.
   */
  immutable?: boolean;
  /** Default `'key'`. `'reference'` does not preserve state across reloads. */
  nodeIdentity?: TreeDataIdentity;
  preserveState?: boolean | TreeDataPreserve;
  /** Enables in-place mutation detection and warnings. Defaults to `isDevelopment()`. */
  development?: boolean;
  onWarn?: (message: string) => void;
  /** Fires once per data assignment that changes the reference. */
  onDataChange?: (detail: TreeDataChange) => void;
  onStateChange?: (detail: TreeDataStateChange) => void;
}

/** A handle on a node. It resolves live, so it never holds stale data. */
export interface TreeDataHandle<T> {
  readonly key: TreeDataKey;
  /** `false` once the key is no longer in the data. It turns `true` again if the key returns. */
  readonly isAlive: boolean;
  /** The latest item for this key, or `undefined` when not alive. */
  readonly item: T | undefined;
  readonly parentKey: TreeDataKey | undefined;
}

interface Rec<T> {
  readonly id: string;
  readonly key: TreeDataKey;
  readonly item: T;
  readonly parentId: string | undefined;
  childIds: string[];
  /** Development only: shallow copy of the item's own entries, to detect in-place mutation. */
  readonly shape: readonly unknown[] | undefined;
}

interface Snap<T> {
  readonly records: Map<string, Rec<T>>;
  readonly rootIds: string[];
}

function shapeOf(item: object): unknown[] {
  const out: unknown[] = [];
  for (const [name, value] of Object.entries(item)) out.push(name, value);
  return out;
}

function sameShape(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (
    typeof a !== 'object' ||
    typeof b !== 'object' ||
    a === null ||
    b === null
  )
    return false;
  if (a instanceof Date || b instanceof Date)
    return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const names = Object.keys(left);
  if (names.length !== Object.keys(right).length) return false;
  return names.every(
    (name) =>
      Object.prototype.hasOwnProperty.call(right, name) &&
      deepEqual(left[name], right[name]),
  );
}

function normalizePreserve(
  value: boolean | TreeDataPreserve | undefined,
): Required<TreeDataPreserve> {
  if (typeof value === 'object') {
    return {
      expansion: value.expansion ?? true,
      selection: value.selection ?? true,
      checked: value.checked ?? true,
      focus: value.focus ?? true,
      scroll: value.scroll ?? true,
    };
  }
  const on = value ?? true;
  return {
    expansion: on,
    selection: on,
    checked: on,
    focus: on,
    scroll: on,
  };
}

/**
 * Hierarchical data bound to per-node view state. Each assignment of `data` is reconciled with
 * the previous snapshot by node key; surviving nodes keep their expansion, selection, checked
 * state, focus and scroll anchor.
 */
export class TreeDataStore<T extends object> {
  /** Reference check (`true`) versus deep comparison (`false`). May change at runtime. */
  immutable: boolean;
  readonly nodeIdentity: TreeDataIdentity;

  private snap: Snap<T>;
  private current: readonly T[];
  private preserve: Required<TreeDataPreserve>;
  private readonly dev: boolean;
  private readonly byItem = new WeakMap<object, Rec<T>>();
  private readonly refIds = new WeakMap<object, string>();
  private refCounter = 0;
  private keyIndex: Map<string, string> | undefined;
  private readonly warned = new Set<string>();
  private readonly flags: Record<TreeDataFlag, Set<string>> = {
    expanded: new Set(),
    selected: new Set(),
    checked: new Set(),
  };
  private focusedId: string | undefined;
  private anchorId: string | undefined;

  constructor(
    items: readonly T[],
    private readonly config: TreeDataConfig<T> = {},
  ) {
    this.immutable = config.immutable ?? false;
    this.nodeIdentity = config.nodeIdentity ?? 'key';
    this.dev = config.development ?? isDevelopment();
    this.preserve = normalizePreserve(config.preserveState);
    if (this.nodeIdentity === 'key' && config.key === undefined)
      throw new TypeError(
        "TreeDataStore needs a `key` accessor unless nodeIdentity is 'reference'.",
      );
    this.current = items;
    this.snap = this.build(
      items,
      { records: new Map(), rootIds: [] },
      false,
    ).snap;
  }

  get data(): readonly T[] {
    return this.current;
  }

  /** Assigning is the same as {@link setData}. */
  set data(next: readonly T[]) {
    this.setData(next);
  }

  /** Number of nodes in the current snapshot. */
  get size(): number {
    return this.snap.records.size;
  }

  get preserveState(): Readonly<Required<TreeDataPreserve>> {
    return this.preserve;
  }

  setPreserveState(value: boolean | TreeDataPreserve): void {
    this.preserve = normalizePreserve(value);
  }

  /**
   * Replaces the data and reconciles. Assigning the same reference does nothing and returns
   * `undefined`; any other reference returns the diff, also delivered to `onDataChange`.
   */
  setData(next: readonly T[]): TreeDataChange | undefined {
    if (next === this.current) {
      this.verify();
      return undefined;
    }
    const prev = this.snap;
    const trust = this.immutable;
    const built = this.build(next, prev, trust);
    const after = built.snap;

    const added: TreeDataKey[] = [];
    const removed: TreeDataKey[] = [];
    const moved: TreeDataMove[] = [];
    const updated: TreeDataKey[] = [];
    for (const [id, rec] of after.records) {
      const old = prev.records.get(id);
      if (!old) {
        added.push(rec.key);
        continue;
      }
      if (old === rec) continue;
      if (old.parentId !== rec.parentId)
        moved.push({
          key: rec.key,
          fromParent: this.keyAt(prev, old.parentId),
          toParent: this.keyAt(after, rec.parentId),
        });
      const changed = trust
        ? old.item !== rec.item
        : !deepEqual(old.item, rec.item);
      if (changed) updated.push(rec.key);
    }
    for (const [id, old] of prev.records)
      if (!after.records.has(id)) removed.push(old.key);

    this.current = next;
    this.snap = after;
    this.keyIndex = undefined;
    const settled = this.settle(prev, after);

    const detail: TreeDataChange = {
      added,
      removed,
      moved,
      updated,
      stateDropped: settled.dropped,
      focus: settled.focus,
      announcement: settled.announcement,
      activeDescendant: this.focused,
      scrollAnchor: this.scrollAnchor,
      visited: built.visited,
      skipped: built.skipped,
      immutable: trust,
    };
    this.config.onDataChange?.(detail);
    return detail;
  }

  /**
   * A live handle for a key, or `undefined` when the key is not in the data now. In `key`
   * identity the handle survives reloads; in `reference` identity it dies with its object.
   */
  getNode(key: TreeDataKey): TreeDataHandle<T> | undefined {
    const id = this.idOf(key);
    if (id === undefined) return undefined;
    const read = (): Rec<T> | undefined => this.snap.records.get(id);
    const stable = read()?.key ?? key;
    return {
      key: stable,
      get isAlive() {
        return read() !== undefined;
      },
      get item() {
        return read()?.item;
      },
      get parentKey() {
        return this.isAlive ? parentKeyOf(read()) : undefined;
      },
    };

    function parentKeyOf(rec: Rec<T> | undefined): TreeDataKey | undefined {
      return rec?.parentId === undefined ? undefined : undefined;
    }
  }

  getState(kind: TreeDataFlag, key: TreeDataKey): boolean {
    const id = this.idOf(key);
    return id !== undefined && this.flags[kind].has(id);
  }

  /** Sets expanded, selected or checked. Returns `false` for a key not in the data. */
  setState(kind: TreeDataFlag, key: TreeDataKey, on: boolean): boolean {
    const id = this.idOf(key);
    if (id === undefined) return false;
    const set = this.flags[kind];
    if (set.has(id) === on) return true;
    if (on) set.add(id);
    else set.delete(id);
    this.notify({ kind, reason: 'api', keys: [this.keyOfId(id)] });
    return true;
  }

  stateKeys(kind: TreeDataFlag): TreeDataKey[] {
    return [...this.flags[kind]].map((id) => this.keyOfId(id));
  }

  get focused(): TreeDataKey | undefined {
    return this.focusedId === undefined
      ? undefined
      : this.keyOfId(this.focusedId);
  }

  setFocused(key: TreeDataKey | undefined): boolean {
    return this.point('focused', key);
  }

  get scrollAnchor(): TreeDataKey | undefined {
    return this.anchorId === undefined
      ? undefined
      : this.keyOfId(this.anchorId);
  }

  /** The view reports its first visible node here before a refresh. */
  setScrollAnchor(key: TreeDataKey | undefined): boolean {
    return this.point('scrollAnchor', key);
  }

  private point(
    kind: 'focused' | 'scrollAnchor',
    key: TreeDataKey | undefined,
  ): boolean {
    const id = key === undefined ? undefined : this.idOf(key);
    if (key !== undefined && id === undefined) return false;
    const current = kind === 'focused' ? this.focusedId : this.anchorId;
    if (current === id) return true;
    if (kind === 'focused') this.focusedId = id;
    else this.anchorId = id;
    this.notify({
      kind,
      reason: 'api',
      keys: id === undefined ? [] : [this.keyOfId(id)],
    });
    return true;
  }

  private notify(detail: TreeDataStateChange): void {
    this.config.onStateChange?.(detail);
  }

  private idOf(key: TreeDataKey): string | undefined {
    if (this.nodeIdentity === 'key') {
      const id = String(key);
      return this.snap.records.has(id) ? id : undefined;
    }
    if (!this.keyIndex) {
      this.keyIndex = new Map();
      for (const rec of this.snap.records.values())
        this.keyIndex.set(String(rec.key), rec.id);
    }
    return this.keyIndex.get(String(key));
  }

  private keyOfId(id: string): TreeDataKey {
    return this.snap.records.get(id)?.key ?? id;
  }

  private keyAt(snap: Snap<T>, id: string | undefined): TreeDataKey | undefined {
    return id === undefined ? undefined : snap.records.get(id)?.key;
  }

  private childrenOf(item: T): readonly T[] {
    const children = this.config.children ?? 'children';
    if (typeof children === 'function') return children(item) ?? [];
    const value = getPath(item, children);
    return Array.isArray(value) ? (value as readonly T[]) : [];
  }

  private labelOf(rec: Rec<T>): string {
    const { label } = this.config;
    if (label === undefined) return String(rec.key);
    const value =
      typeof label === 'function' ? label(rec.item) : getPath(rec.item, label);
    return typeof value === 'string'
      ? value
      : typeof value === 'number'
        ? String(value)
        : String(rec.key);
  }

  private identify(item: T): { id: string; key: TreeDataKey } {
    const { key } = this.config;
    const raw: unknown =
      key === undefined
        ? undefined
        : typeof key === 'function'
          ? key(item)
          : getPath(item, key);
    if (this.nodeIdentity === 'key') {
      if (typeof raw !== 'string' && typeof raw !== 'number')
        throw new TypeError('A tree item has no usable key (string or number).');
      return { id: String(raw), key: raw };
    }
    let id = this.refIds.get(item);
    if (id === undefined) {
      id = `ref:${++this.refCounter}`;
      this.refIds.set(item, id);
    }
    return {
      id,
      key: typeof raw === 'string' || typeof raw === 'number' ? raw : id,
    };
  }

  /**
   * Builds a snapshot. With `trust`, an item whose reference was in the previous snapshot is
   * reused together with its subtree and none of its accessors run.
   */
  private build(
    items: readonly T[],
    prev: Snap<T>,
    trust: boolean,
  ): { snap: Snap<T>; visited: number; skipped: number } {
    const records = new Map<string, Rec<T>>();
    let visited = 0;
    let skipped = 0;
    const walk = (
      list: readonly T[],
      parentId: string | undefined,
    ): string[] => {
      const ids: string[] = [];
      for (const item of list) {
        const hit = trust ? this.byItem.get(item) : undefined;
        if (hit && prev.records.get(hit.id) === hit && !records.has(hit.id)) {
          const rec = hit.parentId === parentId ? hit : { ...hit, parentId };
          skipped += 1 + this.reuse(rec, prev, records);
          ids.push(rec.id);
          continue;
        }
        visited++;
        const { id, key } = this.identify(item);
        if (records.has(id)) {
          this.warn(`Duplicate node key ${String(key)}; the first node wins.`);
          continue;
        }
        const rec: Rec<T> = {
          id,
          key,
          item,
          parentId,
          childIds: [],
          shape: this.dev ? shapeOf(item) : undefined,
        };
        records.set(id, rec);
        this.byItem.set(item, rec);
        rec.childIds = walk(this.childrenOf(item), id);
        ids.push(id);
      }
      return ids;
    };
    const rootIds = walk(items, undefined);
    return { snap: { records, rootIds }, visited, skipped };
  }

  /** Copies a reused subtree into the new snapshot. Returns the number of descendants. */
  private reuse(
    rec: Rec<T>,
    prev: Snap<T>,
    records: Map<string, Rec<T>>,
  ): number {
    records.set(rec.id, rec);
    if (prev.records.get(rec.id) !== rec) this.byItem.set(rec.item, rec);
    this.checkMutation(rec, prev.records);
    let count = 0;
    for (const childId of rec.childIds) {
      const child = prev.records.get(childId);
      if (child && !records.has(childId)) count += 1 + this.reuse(child, prev, records);
    }
    return count;
  }

  /** Development only: reports an item that changed although its reference did not. */
  private checkMutation(
    rec: Rec<T>,
    records: ReadonlyMap<string, Rec<T>>,
  ): void {
    if (!this.dev || rec.shape === undefined) return;
    const kids = this.childrenOf(rec.item);
    const changed =
      !sameShape(rec.shape, shapeOf(rec.item)) ||
      kids.length !== rec.childIds.length ||
      kids.some(
        (kid, i) => records.get(rec.childIds[i] ?? '')?.item !== kid,
      );
    if (changed)
      this.warn(
        `Node ${String(rec.key)} was mutated in place while immutable is true, which is unsupported. Replace the item and its ancestors with new references.`,
      );
  }

  private verify(): void {
    if (!this.dev || !this.immutable) return;
    for (const rec of this.snap.records.values())
      this.checkMutation(rec, this.snap.records);
  }

  /** Drops state of removed nodes and moves focus and scroll anchor to a surviving node. */
  private settle(
    prev: Snap<T>,
    next: Snap<T>,
  ): {
    dropped: TreeDataKey[];
    focus: TreeDataFocusMove | undefined;
    announcement: string | undefined;
  } {
    const p = this.preserve;
    const dropped = new Set<string>();
    const keyIn = (snap: Snap<T>, id: string): TreeDataKey =>
      snap.records.get(id)?.key ?? id;

    const sweep = (kind: TreeDataFlag, keep: boolean): void => {
      const set = this.flags[kind];
      const gone = [...set].filter((id) => !keep || !next.records.has(id));
      for (const id of gone) {
        set.delete(id);
        dropped.add(id);
      }
      if (gone.length > 0)
        this.notify({
          kind,
          reason: 'data',
          keys: gone.map((id) => keyIn(prev, id)),
        });
    };
    sweep('expanded', p.expansion);
    sweep('selected', p.selection);
    sweep('checked', p.checked);

    let focus: TreeDataFocusMove | undefined;
    let announcement: string | undefined;
    const focusedId = this.focusedId;
    if (focusedId !== undefined) {
      if (!p.focus) {
        this.focusedId = undefined;
        dropped.add(focusedId);
        this.notify({ kind: 'focused', reason: 'data', keys: [] });
      } else if (!next.records.has(focusedId)) {
        const target = this.fallback(prev, next, focusedId);
        this.focusedId = target?.id;
        dropped.add(focusedId);
        const to = target ? keyIn(next, target.id) : undefined;
        focus = {
          from: keyIn(prev, focusedId),
          to,
          via: target?.via ?? 'none',
        };
        const from = prev.records.get(focusedId);
        const name = from ? this.labelOf(from) : String(focus.from);
        const landed = target ? next.records.get(target.id) : undefined;
        announcement = landed
          ? `${name} was removed. Focus moved to ${this.labelOf(landed)}.`
          : `${name} was removed. Focus was cleared.`;
        this.notify({
          kind: 'focused',
          reason: 'data',
          keys: to === undefined ? [] : [to],
        });
      }
    }

    const anchorId = this.anchorId;
    if (anchorId !== undefined && (!p.scroll || !next.records.has(anchorId))) {
      const target = p.scroll ? this.fallback(prev, next, anchorId) : undefined;
      this.anchorId = target?.id;
      dropped.add(anchorId);
      this.notify({
        kind: 'scrollAnchor',
        reason: 'data',
        keys: target ? [keyIn(next, target.id)] : [],
      });
    }

    return {
      dropped: [...dropped].map((id) => keyIn(prev, id)),
      focus,
      announcement,
    };
  }

  /** Next sibling, then previous sibling, then the nearest surviving ancestor. */
  private fallback(
    prev: Snap<T>,
    next: Snap<T>,
    id: string,
  ): { id: string; via: TreeDataFocusVia } | undefined {
    const rec = prev.records.get(id);
    if (!rec) return undefined;
    const siblings =
      rec.parentId === undefined
        ? prev.rootIds
        : (prev.records.get(rec.parentId)?.childIds ?? []);
    const at = siblings.indexOf(id);
    const stays = (sibling: string): boolean => {
      const found = next.records.get(sibling);
      return found !== undefined && found.parentId === rec.parentId;
    };
    for (let i = at + 1; i < siblings.length; i++) {
      const sibling = siblings[i];
      if (sibling !== undefined && stays(sibling))
        return { id: sibling, via: 'nextSibling' };
    }
    for (let i = at - 1; i >= 0; i--) {
      const sibling = siblings[i];
      if (sibling !== undefined && stays(sibling))
        return { id: sibling, via: 'previousSibling' };
    }
    for (
      let parent = rec.parentId;
      parent !== undefined;
      parent = prev.records.get(parent)?.parentId
    )
      if (next.records.has(parent)) return { id: parent, via: 'parent' };
    return undefined;
  }

  private warn(message: string): void {
    if (!this.dev || this.warned.has(message)) return;
    this.warned.add(message);
    (this.config.onWarn ?? ((m: string) => console.warn(`[warui] ${m}`)))(
      message,
    );
  }
}