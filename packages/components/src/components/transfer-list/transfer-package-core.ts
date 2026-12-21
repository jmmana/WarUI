
import { getKeyOf, renderTransferListToString } from './transfer-package-render.js';

/**
 * Distribution layer of the transfer list: a framework-agnostic core with SSR,
 * adapter bindings and the audits that guard packaging (all pure functions).
 */
export type TransferCoreKey = string | number;

export interface TransferItem<TItem = Record<string, unknown>> {
  item: TItem;
  key: TransferCoreKey;
  label: string;
}

/** Property names of TItem whose values are string or number. */
export type TransferRowKey<TItem> =
  | {
      [K in keyof TItem]: TItem[K] extends string | number ? K : never;
    }[keyof TItem]
  | ((item: TItem) => TransferCoreKey);

export interface TransferCoreOptions<TItem> {
  dataSource: readonly TItem[];
  targetKeys?: readonly TransferCoreKey[];
  rowKey?: TransferRowKey<TItem>;
  labelKey?: keyof TItem;
  idPrefix?: string;
  renderItem?: (item: TItem) => string;
  onValueChange?: (
    keys: TransferCoreKey[],
    direction: 'right' | 'left',
    moved: TransferCoreKey[],
  ) => void;
  onSelectChange?: (
    source: TransferCoreKey[],
    target: TransferCoreKey[],
  ) => void;
  onHydrated?: () => void;
  dev?: boolean;
}

export interface TransferCoreState {
  targetKeys: TransferCoreKey[];
  selected: { source: TransferCoreKey[]; target: TransferCoreKey[] };
}

export interface TransferCoreModule {
  name: string;
  setup?(core: TransferCore<never>): void;
}

export interface TransferCore<TItem> {
  mount(element: Element): void;
  destroy(): void;
  setOptions(next: Partial<TransferCoreOptions<TItem>>): void;
  getState(): TransferCoreState;
  subscribe(fn: (state: TransferCoreState) => void): () => void;
  registerModule(module: TransferCoreModule): void;
  hasModule(name: string): boolean;
  moveSelected(from: 'source' | 'target'): void;
  toggle(side: 'source' | 'target', key: TransferCoreKey): void;
  setTargetKeys(keys: readonly TransferCoreKey[]): void;
  readonly mounted: boolean;
}

/** Mutable state shared by the functions behind one headless core. */
interface TransferCoreContext<TItem> {
  options: TransferCoreOptions<TItem>;
  state: TransferCoreState;
  root: Element | undefined;
  subs: Set<(s: TransferCoreState) => void>;
  modules: Map<string, TransferCoreModule>;
  core: TransferCore<TItem>;
  onClick: (e: Event) => void;
}

/** Copies the core state so callers cannot mutate it. */
function getTransferCoreSnapshot<TItem>(
  ctx: TransferCoreContext<TItem>,
): TransferCoreState {
  const { state } = ctx;
  return {
    targetKeys: [...state.targetKeys],
    selected: {
      source: [...state.selected.source],
      target: [...state.selected.target],
    },
  };
}

/** Renders the core markup into the mounted element, if any. */
function renderTransferCore<TItem>(ctx: TransferCoreContext<TItem>): void {
  if (ctx.root)
    ctx.root.innerHTML = renderTransferListToString(ctx.options, ctx.state);
}

/** Repaints and notifies every subscriber with a state snapshot. */
function emitTransferCore<TItem>(ctx: TransferCoreContext<TItem>): void {
  renderTransferCore(ctx);
  for (const fn of ctx.subs) fn(getTransferCoreSnapshot(ctx));
}

/** Routes a click on an item or a move button to the core. */
function handleTransferCoreClick<TItem>(
  ctx: TransferCoreContext<TItem>,
  e: Event,
): void {
  const { options, core } = ctx;
  const t = e.target as Element | null;
  const li = t?.closest?.('li[data-key]');
  if (li) {
    const side = li.closest('[data-side]')?.getAttribute('data-side') as
      'source' | 'target';
    const raw = li.getAttribute('data-key') ?? '';
    const key = options.dataSource
      .map((i) => getKeyOf(i, options.rowKey, false, new Set()))
      .find((k) => String(k) === raw);
    if (key !== undefined) core.toggle(side, key);
    return;
  }
  const btn = t?.closest?.('button[data-move]');
  if (btn)
    core.moveSelected(
      btn.getAttribute('data-move') === 'right' ? 'source' : 'target',
    );
}

/** Mounts the core into an element and starts listening for clicks. */
function applyTransferCoreMount<TItem>(
  ctx: TransferCoreContext<TItem>,
  element: Element,
): void {
  if (ctx.root) ctx.core.destroy();
  ctx.root = element;
  renderTransferCore(ctx);
  element.addEventListener('click', ctx.onClick);
  ctx.options.onHydrated?.();
}

/** Unmounts the core and clears its markup. */
function applyTransferCoreDestroy<TItem>(ctx: TransferCoreContext<TItem>): void {
  ctx.root?.removeEventListener('click', ctx.onClick);
  if (ctx.root) ctx.root.innerHTML = '';
  ctx.root = undefined;
}

/** Merges new options and repaints. */
function setTransferCoreOptions<TItem>(
  ctx: TransferCoreContext<TItem>,
  next: Partial<TransferCoreOptions<TItem>>,
): void {
  ctx.options = { ...ctx.options, ...next };
  if (next.targetKeys)
    ctx.state = { ...ctx.state, targetKeys: [...next.targetKeys] };
  emitTransferCore(ctx);
}

/** Toggles one key in the selection of a side. */
function toggleTransferCoreSelection<TItem>(
  ctx: TransferCoreContext<TItem>,
  side: 'source' | 'target',
  key: TransferCoreKey,
): void {
  const { state, options } = ctx;
  const cur = state.selected[side];
  state.selected = {
    ...state.selected,
    [side]: cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key],
  };
  options.onSelectChange?.(
    [...state.selected.source],
    [...state.selected.target],
  );
  emitTransferCore(ctx);
}

/** Moves the selected keys of a side to the other side. */
function applyTransferCoreMove<TItem>(
  ctx: TransferCoreContext<TItem>,
  from: 'source' | 'target',
): void {
  const { state } = ctx;
  const moved = [...state.selected[from]];
  if (!moved.length) return;
  ctx.state = {
    targetKeys:
      from === 'source'
        ? [...state.targetKeys, ...moved]
        : state.targetKeys.filter((k) => !moved.includes(k)),
    selected: { ...state.selected, [from]: [] },
  };
  ctx.options.onValueChange?.(
    [...ctx.state.targetKeys],
    from === 'source' ? 'right' : 'left',
    moved,
  );
  emitTransferCore(ctx);
}

/** Creates transfer list core. */
export function createTransferListCore<TItem>(
  initial: TransferCoreOptions<TItem>,
): TransferCore<TItem> {
  const ctx = {
    options: { ...initial },
    state: {
      targetKeys: [...(initial.targetKeys ?? [])],
      selected: { source: [], target: [] },
    },
    root: undefined,
    subs: new Set(),
    modules: new Map(),
  } as unknown as TransferCoreContext<TItem>;
  ctx.onClick = (e) => handleTransferCoreClick(ctx, e);
  const core: TransferCore<TItem> = {
    get mounted() {
      return ctx.root !== undefined;
    },
    mount: (element) => applyTransferCoreMount(ctx, element),
    destroy: () => applyTransferCoreDestroy(ctx),
    setOptions: (next) => setTransferCoreOptions(ctx, next),
    getState: () => getTransferCoreSnapshot(ctx),
    subscribe(fn) {
      ctx.subs.add(fn);
      return () => ctx.subs.delete(fn);
    },
    registerModule(m) {
      ctx.modules.set(m.name, m);
      m.setup?.(core as unknown as TransferCore<never>);
    },
    hasModule: (name) => ctx.modules.has(name),
    toggle: (side, key) => toggleTransferCoreSelection(ctx, side, key),
    moveSelected: (from) => applyTransferCoreMove(ctx, from),
    setTargetKeys(keys) {
      ctx.state = { ...ctx.state, targetKeys: [...keys] };
      emitTransferCore(ctx);
    },
  };
  ctx.core = core;
  return core;
}

export { getTransferIsServer, renderTransferListToString } from './transfer-package-render.js';
