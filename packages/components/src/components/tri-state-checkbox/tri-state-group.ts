import type { WarTriState } from './war-tri-state-checkbox.js';

export interface WarTriStateGroupItem {
  id?: string;
  value?: string;
  state: WarTriState;
  disabled?: boolean;
  children?: readonly WarTriStateGroupItem[];
}

export interface WarTriStateGroupOptions {
  cascade?: boolean;
  cascadeIndeterminate?: boolean;
  skipDisabledOnCascade?: boolean;
  indeterminateAction?: 'check-all' | 'uncheck-all';
  deriveStateFn?: (
    children: readonly WarTriStateGroupItem[],
  ) => WarTriState | undefined;
}

function validState(value: unknown): value is WarTriState {
  return (
    value === 'checked' || value === 'indeterminate' || value === 'unchecked'
  );
}

export function deriveStateFromChildren(
  states: readonly WarTriState[],
): WarTriState {
  if (!Array.isArray(states)) return 'unchecked';
  const valid: WarTriState[] = states.filter(validState);
  const first = valid[0];
  if (first === undefined) return 'unchecked';
  return valid.every((state) => state === first) ? first : 'indeterminate';
}

export function getGroupSummary(items: readonly WarTriStateGroupItem[]) {
  let checkedCount = 0;
  let indeterminateCount = 0;
  let uncheckedCount = 0;
  for (const item of items) {
    if (item.state === 'checked') checkedCount++;
    else if (item.state === 'indeterminate') indeterminateCount++;
    else uncheckedCount++;
  }
  return {
    total: items.length,
    checkedCount,
    indeterminateCount,
    uncheckedCount,
    state: deriveStateFromChildren(items.map(({ state }) => state)),
  };
}

export function deriveTableHeaderState(
  selectedCount: number,
  selectableCount: number,
): WarTriState {
  if (
    !Number.isFinite(selectableCount) ||
    !Number.isFinite(selectedCount) ||
    selectableCount <= 0 ||
    selectedCount <= 0
  )
    return 'unchecked';
  return selectedCount >= selectableCount ? 'checked' : 'indeterminate';
}

export function buildGroupChangePayload(
  items: readonly WarTriStateGroupItem[],
) {
  const selectedIds: string[] = [];
  const selectedValues: string[] = [];
  const indeterminateIds: string[] = [];
  items.forEach((item, index) => {
    const id = item.id ?? item.value ?? String(index);
    if (item.state === 'checked') {
      selectedIds.push(id);
      selectedValues.push(item.value ?? id);
    } else if (item.state === 'indeterminate') indeterminateIds.push(id);
  });
  return {
    state: getGroupSummary(items).state,
    selectedIds,
    selectedValues,
    indeterminateIds,
    totalCount: items.length,
  };
}

function aggregate(
  items: readonly WarTriStateGroupItem[],
  derive?: WarTriStateGroupOptions['deriveStateFn'],
): WarTriState {
  const custom = derive?.(items);
  if (custom !== undefined) return validState(custom) ? custom : 'unchecked';
  return deriveStateFromChildren(items.map(({ state }) => state));
}

function normalize(
  items: readonly WarTriStateGroupItem[],
): WarTriStateGroupItem[] {
  if (!Array.isArray(items)) return [];
  return (items as readonly WarTriStateGroupItem[]).flatMap((item) => {
    if (!item || !validState(item.state)) return [];
    return item.children
      ? [{ ...item, children: normalize(item.children) }]
      : [{ ...item }];
  });
}

/** Maintains hierarchical checkbox state without depending on a renderer. */
export class WarTriStateGroup extends EventTarget {
  #items: readonly WarTriStateGroupItem[];
  #filter?: (item: WarTriStateGroupItem) => boolean;

  constructor(
    items: readonly WarTriStateGroupItem[] = [],
    readonly options: WarTriStateGroupOptions = {},
  ) {
    super();
    this.#items = this.#rollup(normalize(items));
  }

  get items(): readonly WarTriStateGroupItem[] {
    return this.#items;
  }
  get visibleItems(): readonly WarTriStateGroupItem[] {
    return this.#filter ? this.#items.filter(this.#filter) : this.#items;
  }
  get state(): WarTriState {
    return aggregate(this.visibleItems, this.options.deriveStateFn);
  }

  setItems(items: readonly WarTriStateGroupItem[]): void {
    this.#items = this.#rollup(normalize(items));
    this.#publish();
  }

  setFilter(predicate?: (item: WarTriStateGroupItem) => boolean): void {
    this.#filter = predicate;
    this.#publish();
  }

  setItemState(id: string, state: WarTriState): void {
    if (!validState(state)) return;
    const descend = (
      items: readonly WarTriStateGroupItem[],
    ): readonly WarTriStateGroupItem[] =>
      items.map((item) => {
        if (item.id === id) {
          if (item.disabled) return item;
          if (
            item.children &&
            this.options.cascade !== false &&
            (state !== 'indeterminate' || this.options.cascadeIndeterminate)
          ) {
            const children = this.#transform(item.children, () => state);
            return children === item.children ? item : { ...item, children };
          }
          return item.state === state ? item : { ...item, state };
        }
        if (!item.children) return item;
        const children = descend(item.children);
        return children.every(
          (child, index) => child === item.children?.[index],
        )
          ? item
          : { ...item, children };
      });
    const next = descend(this.#items);
    if (next.some((item, index) => item !== this.#items[index])) {
      this.#items = this.#rollup(
        next,
        this.options.cascade === false ? id : undefined,
      );
      this.#publish();
    }
  }

  activateParent(): void {
    const next =
      this.state === 'checked' ||
      (this.state === 'indeterminate' &&
        this.options.indeterminateAction === 'uncheck-all')
        ? 'unchecked'
        : 'checked';
    if (this.options.cascade !== false) this.#apply(() => next);
  }

  selectAll(): void {
    this.#apply(() => 'checked');
  }
  clearAll(): void {
    this.#apply(() => 'unchecked');
  }

  invertSelection(
    options: { indeterminate?: 'checked' | 'unchecked' } = {},
  ): void {
    this.#apply((state) =>
      state === 'checked'
        ? 'unchecked'
        : state === 'unchecked'
          ? 'checked'
          : (options.indeterminate ?? 'checked'),
    );
  }

  #apply(resolve: (state: WarTriState) => WarTriState): void {
    const visible = new Set(this.visibleItems);
    const next = this.#items.map((item) =>
      visible.has(item) ? this.#transform([item], resolve)[0]! : item,
    );
    if (next.every((item, index) => item === this.#items[index])) return;
    this.#items = this.#rollup(next);
    this.#publish();
  }

  #transform(
    items: readonly WarTriStateGroupItem[],
    resolve: (state: WarTriState) => WarTriState,
  ): readonly WarTriStateGroupItem[] {
    const next = items.map((item) => {
      if (item.disabled && this.options.skipDisabledOnCascade !== false)
        return item;
      if (item.children) {
        const children = this.#transform(item.children, resolve);
        return children === item.children ? item : { ...item, children };
      }
      const state = resolve(item.state);
      return state === item.state ? item : { ...item, state };
    });
    return next.every((item, index) => item === items[index]) ? items : next;
  }

  #rollup(
    items: readonly WarTriStateGroupItem[],
    preserve?: string,
  ): WarTriStateGroupItem[] {
    return items.map((item) => {
      if (!item.children) return item;
      const children = this.#rollup(item.children, preserve);
      return {
        ...item,
        children,
        state:
          preserve !== undefined && item.id === preserve
            ? item.state
            : aggregate(children, this.options.deriveStateFn),
      };
    });
  }

  #publish(): void {
    this.dispatchEvent(
      new CustomEvent('war-tri-state-checkbox-group-change', {
        detail: {
          ...buildGroupChangePayload(this.visibleItems),
          state: this.state,
        },
      }),
    );
  }
}

/** Applies a map of states to checkboxes by `name` or `id`; returns how many changed. */
export function applyCheckboxStates(
  items: readonly {
    name?: string;
    id?: string;
    setState(state: 'unchecked' | 'indeterminate' | 'checked'): void;
    getState(): 'unchecked' | 'indeterminate' | 'checked';
  }[],
  nextStateMap: Record<string, 'unchecked' | 'indeterminate' | 'checked'>,
): number {
  let changed = 0;
  for (const item of items) {
    const next = nextStateMap[item.name || item.id || ''];
    if (next && item.getState() !== next) {
      item.setState(next);
      changed += 1;
    }
  }
  return changed;
}
