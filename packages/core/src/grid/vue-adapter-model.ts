export const gridVueModels = [
  'selection',
  'filter-model',
  'sort-model',
  'page',
] as const;
export type GridVueModelName = (typeof gridVueModels)[number];

/** v-model on selection, filter model, sort model and page: update:* events for each. */
export function gridVueEmits(): string[] {
  return [
    ...gridVueModels.map((m) => `update:${m}`),
    'row-click',
    'cell-edit',
    'grid-ready',
  ];
}

/** Binds v-model props to the core; changes flow out through update:* exactly once. */
export class GridVueBinding {
  readonly emitted: { name: string; value: unknown }[] = [];
  private props: Partial<Record<GridVueModelName, unknown>> = {};

  setProps(next: Partial<Record<GridVueModelName, unknown>>): void {
    this.props = { ...this.props, ...next };
  }

  /** User changes inside the grid. */
  coreChanged(model: GridVueModelName, value: unknown): void {
    if (Object.is(this.props[model], value)) return;
    this.props[model] = value;
    this.emitted.push({ name: `update:${model}`, value });
  }

  get(model: GridVueModelName): unknown {
    return this.props[model];
  }
}

/** Attribute fallthrough must not register a declared event twice. */
export function gridVueListeners(
  declared: readonly string[],
  attrs: readonly string[],
): string[] {
  const own = new Set(declared);
  return [...declared, ...attrs.filter((a) => !own.has(a))];
}

export function gridVueSlotNames(field: string): string[] {
  return [`cell-${field}`, `header-${field}`, `editor-${field}`];
}

export const gridVueSupport = {
  vue: '>=3.5',
  nuxt: 'client-only island with SSR placeholder',
} as const;
