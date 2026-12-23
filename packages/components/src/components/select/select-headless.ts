import type { SelectPartName } from './select-headless-parts.js';

/** Items from data or from declarative children, in one collection. */
export function selectCollection<T>(
  source:
    | { items: readonly T[] }
    | { children: readonly { value: string; label: string }[] },
  itemToKey: (item: T) => string = String,
  itemToString: (item: T) => string = String,
) {
  const entries =
    'items' in source
      ? source.items.map((item) => ({
          key: itemToKey(item),
          label: itemToString(item),
        }))
      : source.children.map((c) => ({ key: c.value, label: c.label }));
  return { entries, size: entries.length, at: (i: number) => entries[i] };
}


/** Async source: debounce is the caller's timer; stale responses never win; results are cached. */
export function selectAsyncSource<T>(
  load: (query: string, signal: AbortSignal) => Promise<T[]>,
) {
  let seq = 0;
  let controller: AbortController | undefined;
  const cache = new Map<string, T[]>();
  return {
    cache,
    async search(query: string): Promise<{ items: T[]; stale: boolean }> {
      const cached = cache.get(query);
      if (cached) return { items: cached, stale: false };
      controller?.abort();
      controller = new AbortController();
      const mine = (seq += 1);
      const signal = controller.signal;
      try {
        const items = await load(query, signal);
        if (mine !== seq) return { items: [], stale: true };
        cache.set(query, items);
        return { items, stale: false };
      } catch {
        return { items: [], stale: true };
      }
    },
  };
}


export const selectDecorate = (
  label: string,
  decorators: readonly ((label: string) => string)[],
) => decorators.reduce((acc, d) => d(acc), label);


export interface SelectKeymap {
  [chord: string]: string;
}

export const selectDefaultKeymap: SelectKeymap = {
  ArrowDown: 'next',
  ArrowUp: 'previous',
  Enter: 'select',
  Escape: 'close',
};


export function selectResolveKey(
  keymap: SelectKeymap,
  overrides: SelectKeymap,
  event: { key: string; ctrlKey?: boolean },
) {
  const chord = event.ctrlKey ? `Ctrl+${event.key}` : event.key;
  return { ...keymap, ...overrides }[chord];
}


/** Next index in a grid layout, row-major. */
export function selectGridMove(
  index: number,
  key: string,
  columns: number,
  count: number,
): number {
  const delta =
    (
      {
        ArrowRight: 1,
        ArrowLeft: -1,
        ArrowDown: columns,
        ArrowUp: -columns,
      } as Record<string, number>
    )[key] ?? 0;
  const next = index + delta;
  return next < 0 || next >= count ? index : next;
}


/** Positioning escape hatch: the consumer supplies the layer; the select keeps outside-click and focus return. */
export function selectOwnPositioning(
  layer: { show: (anchor: string) => void; hide: () => void },
  anchor = 'trigger',
) {
  let focus = '';
  return {
    open(from: string) {
      focus = from;
      layer.show(anchor);
    },
    outsideClick() {
      layer.hide();
      return focus;
    },
  };
}


/** Reports composition mistakes found in a rendered prop list. */
export function selectValidateComposition(
  parts: readonly { part: SelectPartName; props: Record<string, unknown> }[],
): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  const has = (p: SelectPartName) => parts.some((x) => x.part === p);
  if (
    has('Listbox') &&
    !has('Label') &&
    !parts.some((x) => x.props['aria-label'])
  )
    issues.push('Missing label');
  for (const { part, props } of parts) {
    const id = props.id;
    if (typeof id === 'string') {
      if (ids.has(id)) issues.push(`Duplicate id ${id}`);
      ids.add(id);
    }
    if (part === 'Option' && props.role !== 'option')
      issues.push('Option role overridden');
    if (part === 'Trigger' && props['aria-expanded'] === undefined)
      issues.push('Trigger props not spread');
  }
  return issues;
}
export type { SelectHeadlessState, SelectChangeType, SelectProposedChange, SelectFilterResult, SelectFilterStrategy, SelectMiddleware } from './select-headless-filters.js';
export { selectFilterStrategies, selectPipeline, selectDedupe, selectSortBy, selectLimit, selectPinFirst } from './select-headless-filters.js';
export type { SelectPlugin, SelectControllerOptions } from './select-headless-controller.js';
export { selectDefinePlugin, selectCreateController, selectUseSelector } from './select-headless-controller.js';
export type { SelectPartName, SelectOptionState } from './select-headless-parts.js';
export { selectMergeProps, selectPartProps, selectResolveSlots, selectRenderOptions, selectRenderValue } from './select-headless-parts.js';
