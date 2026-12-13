/** A framework-free transfer list: state plus prop getters, no CSS or markup. */
export interface HeadlessItem {
  key: string | number;
  label: string;
  disabled?: boolean;
}
export interface HeadlessOptions {
  items: readonly HeadlessItem[];
  defaultValue?: ReadonlyArray<string | number>;
  onValueChange?: (value: Array<string | number>) => void;
}
export interface HeadlessState {
  source: HeadlessItem[];
  target: HeadlessItem[];
  selection: { source: Array<string | number>; target: Array<string | number> };
  focused: { source?: string | number; target?: string | number };
}
type Side = 'source' | 'target';
type Props = Record<string, unknown>;

type Handler = (e: {
  key?: string;
  defaultPrevented?: boolean;
  preventDefault(): void;
}) => void;
/** Composes handlers; a consumer preventDefault suppresses the built-in one. */
function headlessMerge(...parts: Props[]): Props {
  const out: Props = {};
  for (const p of parts)
    for (const [k, v] of Object.entries(p)) {
      const prev = out[k];
      if (
        /^on[A-Z]/.test(k) &&
        typeof v === 'function' &&
        typeof prev === 'function'
      ) {
        const first = prev as Handler;
        const second = v as Handler;
        out[k] = (e: Parameters<Handler>[0]) => {
          first(e);
          if (!e.defaultPrevented) second(e);
        };
      } else out[k] = v;
    }
  return out;
}

export function createTransferList(options: HeadlessOptions) {
  const byKey = new Map(options.items.map((i) => [i.key, i]));
  let target: Array<string | number> = [...(options.defaultValue ?? [])].filter(
    (k) => byKey.has(k),
  );
  const selection: HeadlessState['selection'] = { source: [], target: [] };
  const focused: HeadlessState['focused'] = {};
  const listeners = new Set<() => void>();
  const queries: Record<Side, string> = { source: '', target: '' };
  let announcement = '';
  const emit = (): void => listeners.forEach((l) => l());
  const list = (side: Side): HeadlessItem[] =>
    side === 'target'
      ? target
          .map((k) => byKey.get(k))
          .filter((x): x is HeadlessItem => Boolean(x))
      : options.items.filter((i) => !target.includes(i.key));
  const toggle = (side: Side, key: string | number): void => {
    const sel = selection[side];
    selection[side] = sel.includes(key)
      ? sel.filter((k) => k !== key)
      : [...sel, key];
    emit();
  };
  const move = (from: Side, all = false): Array<string | number> => {
    const keys = (
      all
        ? list(from)
            .filter((i) => !i.disabled)
            .map((i) => i.key)
        : selection[from]
    ).filter((k) => !byKey.get(k)?.disabled);
    if (!keys.length) return target;
    target =
      from === 'source'
        ? [...target, ...keys]
        : target.filter((k) => !keys.includes(k));
    selection[from] = [];
    announcement = `${keys.length} moved`;
    options.onValueChange?.([...target]);
    emit();
    return target;
  };
  const focusStep = (side: Side, key: string | number, step: number): void => {
    const items = list(side).filter((i) => !i.disabled);
    const at = items.findIndex((i) => i.key === key);
    const next = items[Math.max(0, Math.min(items.length - 1, at + step))];
    if (next) {
      focused[side] = next.key;
      emit();
    }
  };
  const api = {
    mergeProps: headlessMerge,
    getTransferButtonProps(
      direction: 'toTarget' | 'toSource',
      all = false,
    ): Props {
      return {
        ...api.getMoveButtonProps(direction, all),
        'data-direction': direction,
      };
    },
    getSearchProps(side: Side): Props {
      return {
        type: 'search',
        role: 'searchbox',
        'aria-label': `Search ${side}`,
        value: queries[side],
        onValueChange: (e: { target: { value: string } }) => {
          queries[side] = e.target.value;
          emit();
        },
      };
    },
    getLiveRegionProps: (): Props => ({
      role: 'status',
      'aria-live': 'polite',
      'aria-atomic': true,
      children: announcement,
    }),
    get state(): HeadlessState {
      return api.getState();
    },
    actions: {
      toggle: (side: Side, key: string | number) => toggle(side, key),
      moveSelected: (from: Side) => move(from),
      moveAll: (from: Side) => move(from, true),
    },
    getState: (): HeadlessState => ({
      source: list('source'),
      target: list('target'),
      selection: {
        source: [...selection.source],
        target: [...selection.target],
      },
      focused: { ...focused },
    }),
    subscribe(fn: () => void): () => void {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    toggle,
    moveSelected: (from: Side) => move(from),
    moveAll: (from: Side) => move(from, true),
    getRootProps: (): Props => ({
      role: 'group',
      'data-transferring': undefined,
    }),
    getPanelProps: (side: Side): Props => ({
      role: 'group',
      'data-side': side,
      'data-empty': list(side).length === 0 ? '' : undefined,
    }),
    getListProps: (side: Side): Props => ({
      role: 'listbox',
      'aria-multiselectable': true,
      'data-side': side,
    }),
    getItemProps(side: Side, item: HeadlessItem): Props {
      const selected = selection[side].includes(item.key);
      const first = list(side).find((i) => !i.disabled)?.key;
      const tab = (focused[side] ?? first) === item.key;
      return {
        role: 'option',
        'aria-selected': selected,
        'aria-disabled': item.disabled ? true : undefined,
        tabIndex: tab ? 0 : -1,
        'data-selected': selected ? '' : undefined,
        'data-disabled': item.disabled ? '' : undefined,
        onClick: () => !item.disabled && toggle(side, item.key),
        onKeyDown: (e: { key: string; preventDefault(): void }) => {
          if (e.key === ' ') {
            e.preventDefault();
            if (!item.disabled) toggle(side, item.key);
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            focusStep(side, item.key, e.key === 'ArrowDown' ? 1 : -1);
          } else if (e.key === 'Enter') {
            e.preventDefault();
            if (!selection[side].length && !item.disabled)
              selection[side] = [item.key];
            move(side);
          }
        },
      };
    },
    getMoveButtonProps: (
      direction: 'toTarget' | 'toSource',
      all = false,
    ): Props => {
      const from: Side = direction === 'toTarget' ? 'source' : 'target';
      return {
        type: 'button',
        'aria-label': `${all ? 'Move all' : 'Move selected'} ${direction === 'toTarget' ? 'right' : 'left'}`,
        disabled: all ? list(from).length === 0 : selection[from].length === 0,
        onClick: () => move(from, all),
      };
    },
  };
  return api;
}
