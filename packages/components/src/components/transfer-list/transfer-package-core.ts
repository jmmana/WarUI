
import type { TransferRowKey, TransferCoreKey, TransferCoreOptions, TransferCoreState, TransferCore, TransferCoreModule } from './transfer-package-types.js';

/** Handles transfer is server. */
export const handleTransferIsServer = (): boolean => typeof document === 'undefined';

const handleEsc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function handleKeyOf<TItem>(
  item: TItem,
  rowKey: TransferRowKey<TItem> | undefined,
  dev: boolean,
  seen: Set<TransferCoreKey>,
): TransferCoreKey {
  const raw =
    typeof rowKey === 'function'
      ? rowKey(item)
      : ((item as Record<string, unknown>)[
          String(rowKey ?? 'key')
        ] as TransferCoreKey);
  if (dev && (raw === undefined || raw === null || seen.has(raw)))
    console.warn(
      `war-transfer-list: invalid or duplicate row key "${String(raw)}"`,
    );
  seen.add(raw);
  return raw;
}

function handleLabelOf<TItem>(item: TItem, o: TransferCoreOptions<TItem>): string {
  if (o.renderItem) return o.renderItem(item);
  const v = (item as Record<string, unknown>)[String(o.labelKey ?? 'label')];
  return typeof v === 'string' || typeof v === 'number' ? String(v) : '';
}

/** Server-safe markup: every label, the ARIA roles and deterministic ids. */
export function renderTransferListToString<TItem>(
  options: TransferCoreOptions<TItem>,
  state: TransferCoreState = {
    targetKeys: [...(options.targetKeys ?? [])],
    selected: { source: [], target: [] },
  },
): string {
  const prefix = options.idPrefix ?? 'war-tl';
  const seen = new Set<TransferCoreKey>();
  const rows = options.dataSource.map((item) => ({
    key: handleKeyOf(item, options.rowKey, options.dev === true, seen),
    label: handleLabelOf(item, options),
  }));
  const pane = (side: 'source' | 'target'): string => {
    const own = rows.filter(
      (r) => state.targetKeys.includes(r.key) === (side === 'target'),
    );
    const title = side === 'source' ? 'Available' : 'Chosen';
    return `<section data-side="${side}" role="group" aria-labelledby="${prefix}-${side}-title"><h3 id="${prefix}-${side}-title">${title} (${own.length})</h3><ul id="${prefix}-${side}-list" role="listbox" aria-multiselectable="true" aria-labelledby="${prefix}-${side}-title">${own
      .map(
        (r) =>
          `<li id="${prefix}-${side}-${handleEsc(String(r.key))}" role="option" data-key="${handleEsc(String(r.key))}" aria-selected="${state.selected[side].includes(r.key)}">${handleEsc(r.label)}</li>`,
      )
      .join('')}</ul></section>`;
  };
  return `<div role="group" data-war-transfer-core>${pane('source')}<div data-ops><button type="button" data-move="right" aria-label="Move selected to the right">&gt;</button><button type="button" data-move="left" aria-label="Move selected to the left">&lt;</button></div>${pane('target')}</div>`;
}

/** Creates transfer list core. */
export function createTransferListCore<TItem>(
  initial: TransferCoreOptions<TItem>,
): TransferCore<TItem> {
  let options = { ...initial };
  let state: TransferCoreState = {
    targetKeys: [...(options.targetKeys ?? [])],
    selected: { source: [], target: [] },
  };
  let root: Element | undefined;
  const subs = new Set<(s: TransferCoreState) => void>();
  const modules = new Map<string, TransferCoreModule>();
  const snapshot = (): TransferCoreState => ({
    targetKeys: [...state.targetKeys],
    selected: {
      source: [...state.selected.source],
      target: [...state.selected.target],
    },
  });
  const paint = (): void => {
    if (root) root.innerHTML = renderTransferListToString(options, state);
  };
  const publish = (): void => {
    paint();
    for (const fn of subs) fn(snapshot());
  };
  const onClick = (e: Event): void => {
    const t = e.target as Element | null;
    const li = t?.closest?.('li[data-key]');
    if (li) {
      const side = li.closest('[data-side]')?.getAttribute('data-side') as
        'source' | 'target';
      const raw = li.getAttribute('data-key') ?? '';
      const key = options.dataSource
        .map((i) => handleKeyOf(i, options.rowKey, false, new Set()))
        .find((k) => String(k) === raw);
      if (key !== undefined) core.toggle(side, key);
      return;
    }
    const btn = t?.closest?.('button[data-move]');
    if (btn)
      core.moveSelected(
        btn.getAttribute('data-move') === 'right' ? 'source' : 'target',
      );
  };
  const core: TransferCore<TItem> = {
    get mounted() {
      return root !== undefined;
    },
    mount(element) {
      if (root) core.destroy();
      root = element;
      paint();
      element.addEventListener('click', onClick);
      options.onHydrated?.();
    },
    destroy() {
      root?.removeEventListener('click', onClick);
      if (root) root.innerHTML = '';
      root = undefined;
    },
    setOptions(next) {
      options = { ...options, ...next };
      if (next.targetKeys)
        state = { ...state, targetKeys: [...next.targetKeys] };
      publish();
    },
    getState: snapshot,
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    registerModule(m) {
      modules.set(m.name, m);
      m.setup?.(core as unknown as TransferCore<never>);
    },
    hasModule: (name) => modules.has(name),
    toggle(side, key) {
      const cur = state.selected[side];
      state.selected = {
        ...state.selected,
        [side]: cur.includes(key)
          ? cur.filter((k) => k !== key)
          : [...cur, key],
      };
      options.onSelectChange?.(
        [...state.selected.source],
        [...state.selected.target],
      );
      publish();
    },
    moveSelected(from) {
      const moved = [...state.selected[from]];
      if (!moved.length) return;
      state = {
        targetKeys:
          from === 'source'
            ? [...state.targetKeys, ...moved]
            : state.targetKeys.filter((k) => !moved.includes(k)),
        selected: { ...state.selected, [from]: [] },
      };
      options.onValueChange?.(
        [...state.targetKeys],
        from === 'source' ? 'right' : 'left',
        moved,
      );
      publish();
    },
    setTargetKeys(keys) {
      state = { ...state, targetKeys: [...keys] };
      publish();
    },
  };
  return core;
}
