import { type TransferCoreKey, type TransferRowKey, type TransferCoreOptions, type TransferCoreState } from './transfer-package-core.js';

export const transferIsServer = (): boolean => typeof document === 'undefined';

export const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function keyOf<TItem>(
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

export function labelOf<TItem>(item: TItem, o: TransferCoreOptions<TItem>): string {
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
    key: keyOf(item, options.rowKey, options.dev === true, seen),
    label: labelOf(item, options),
  }));
  const pane = (side: 'source' | 'target'): string => {
    const own = rows.filter(
      (r) => state.targetKeys.includes(r.key) === (side === 'target'),
    );
    const title = side === 'source' ? 'Available' : 'Chosen';
    return `<section data-side="${side}" role="group" aria-labelledby="${prefix}-${side}-title"><h3 id="${prefix}-${side}-title">${title} (${own.length})</h3><ul id="${prefix}-${side}-list" role="listbox" aria-multiselectable="true" aria-labelledby="${prefix}-${side}-title">${own
      .map(
        (r) =>
          `<li id="${prefix}-${side}-${esc(String(r.key))}" role="option" data-key="${esc(String(r.key))}" aria-selected="${state.selected[side].includes(r.key)}">${esc(r.label)}</li>`,
      )
      .join('')}</ul></section>`;
  };
  return `<div role="group" data-war-transfer-core>${pane('source')}<div data-ops><button type="button" data-move="right" aria-label="Move selected to the right">&gt;</button><button type="button" data-move="left" aria-label="Move selected to the left">&lt;</button></div>${pane('target')}</div>`;
}
