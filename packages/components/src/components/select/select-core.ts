/** Framework-agnostic core, adapters' binding contracts, SSR and isolation helpers. */

export interface SelectCoreOptions<
  TOption,
  TValue,
  TMulti extends boolean = false,
> {
  options: readonly TOption[];
  getValue: (option: TOption) => TValue;
  multiple?: TMulti;
  /** Controlled value; when defined the core never changes it by itself. */
  value?: TMulti extends true ? TValue[] : TValue | undefined;
  defaultValue?: TMulti extends true ? TValue[] : TValue | undefined;
  onChange?: (
    value: TMulti extends true ? TValue[] : TValue | undefined,
  ) => void;
}

export interface SelectCoreSnapshot<TV> {
  value: TV;
  open: boolean;
  active: number;
}

export interface SelectCore<TOption, TV> {
  getSnapshot(): SelectCoreSnapshot<TV>;
  subscribe(listener: () => void): () => void;
  select(index: number): void;
  setOpen(open: boolean): void;
  move(by: number): void;
  /** Controlled parents push their value back in here. */
  setProps(value: TV): void;
  options: readonly TOption[];
}

/** One store behind every adapter: no DOM, no framework. */
export function selectCreateCore<
  TOption,
  TValue,
  TMulti extends boolean = false,
>(
  config: SelectCoreOptions<TOption, TValue, TMulti>,
): SelectCore<TOption, TMulti extends true ? TValue[] : TValue | undefined> {
  type TV = TMulti extends true ? TValue[] : TValue | undefined;
  const controlled = config.value !== undefined;
  let snapshot: SelectCoreSnapshot<TV> = {
    value: (config.value ??
      config.defaultValue ??
      (config.multiple ? [] : undefined)) as TV,
    open: false,
    active: -1,
  };
  const listeners = new Set<() => void>();
  const commit = (next: Partial<SelectCoreSnapshot<TV>>) => {
    snapshot = { ...snapshot, ...next };
    listeners.forEach((listener) => listener());
  };
  return {
    options: config.options,
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    select(index) {
      const option = config.options[index];
      if (option === undefined) return;
      const id = config.getValue(option);
      let value: TV;
      if (config.multiple) {
        const current = snapshot.value as TValue[];
        value = (
          current.includes(id)
            ? current.filter((v) => v !== id)
            : [...current, id]
        ) as TV;
      } else value = id as unknown as TV;
      config.onChange?.(value);
      commit(
        controlled
          ? { open: config.multiple === true }
          : { value, open: config.multiple === true },
      );
    },
    setOpen: (open) =>
      commit({ open, active: open ? Math.max(0, snapshot.active) : -1 }),
    move: (by) =>
      commit({
        active: Math.max(
          0,
          Math.min(config.options.length - 1, snapshot.active + by),
        ),
      }),
    setProps: (value) => commit({ value }),
  };
}

/** Vue v-model contract: modelValue in, update:modelValue out. */
export function selectBindModel<TO, TV>(
  core: SelectCore<TO, TV>,
  emit: (event: string, value: TV) => void,
) {
  return {
    props: () => ({ modelValue: core.getSnapshot().value }),
    sync: (modelValue: TV) => core.setProps(modelValue),
    stop: core.subscribe(() =>
      emit('update:modelValue', core.getSnapshot().value),
    ),
  };
}

/** Angular ControlValueAccessor contract. */
export function selectValueAccessor<TO, TV>(core: SelectCore<TO, TV>) {
  let change: (value: TV) => void = () => undefined;
  let touched: () => void = () => undefined;
  let disabled = false;
  core.subscribe(() => change(core.getSnapshot().value));
  return {
    writeValue: (value: TV) => core.setProps(value),
    registerOnChange: (fn: (value: TV) => void) => (change = fn),
    registerOnTouched: (fn: () => void) => (touched = fn),
    setDisabledState: (state: boolean) => (disabled = state),
    blur: () => touched(),
    get disabled() {
      return disabled;
    },
  };
}

/** Svelte bind:value and Solid accessor style: a getter and setter pair. */
export function selectBindValue<TO, TV>(core: SelectCore<TO, TV>) {
  return [
    () => core.getSnapshot().value,
    (value: TV) => core.setProps(value),
  ] as const;
}

/** Solid-style fine-grained signal over one slice; notifies only when that slice changed. */
export function selectSignal<TO, TV, S>(
  core: SelectCore<TO, TV>,
  slice: (s: SelectCoreSnapshot<TV>) => S,
) {
  let last = slice(core.getSnapshot());
  const effects = new Set<(value: S) => void>();
  core.subscribe(() => {
    const next = slice(core.getSnapshot());
    if (Object.is(next, last)) return;
    last = next;
    effects.forEach((effect) => effect(next));
  });
  return {
    get: () => last,
    effect: (fn: (value: S) => void) => effects.add(fn),
  };
}

/** Runs one script through several adapter factories and reports divergence. */
export function selectParityMatrix(
  adapters: Record<string, () => { run: (script: string[]) => string }>,
  script: string[],
) {
  const results = Object.fromEntries(
    Object.entries(adapters).map(([name, make]) => [name, make().run(script)]),
  );
  const reference = Object.values(results)[0];
  return {
    results,
    identical: Object.values(results).every((r) => r === reference),
  };
}

/** Deterministic ids; a supplied id always wins. */
export function selectCreateIds(prefix = 'war-select') {
  let counter = 0;
  return (supplied?: string) => {
    const base = supplied ?? `${prefix}-${(counter += 1)}`;
    return {
      trigger: `${base}-trigger`,
      listbox: `${base}-listbox`,
      option: (index: number) => `${base}-option-${index}`,
    };
  };
}

const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"]/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string,
  );

export interface SelectServerProps {
  id: string;
  label: string;
  options: readonly { value: string; label: string }[];
  value?: string;
  name?: string;
  native?: boolean;
}

/** Closed-state HTML with no window or document access. */
export function selectRenderServer(props: SelectServerProps): string {
  const chosen = props.options.find((o) => o.value === props.value);
  if (props.native) {
    const opts = props.options
      .map(
        (o) =>
          `<option value="${escapeHtml(o.value)}"${o.value === props.value ? ' selected' : ''}>${escapeHtml(o.label)}</option>`,
      )
      .join('');
    return `<select id="${props.id}-trigger" name="${escapeHtml(props.name ?? '')}" aria-label="${escapeHtml(props.label)}">${opts}</select>`;
  }
  return `<button id="${props.id}-trigger" role="combobox" aria-expanded="false" aria-controls="${props.id}-listbox" aria-label="${escapeHtml(props.label)}">${escapeHtml(chosen?.label ?? '')}</button>`;
}

/** Hydration is clean when client markup equals server markup. */
export const selectHydrationMatches = (server: string, client: string) =>
  server === client;

/** Portal exists only on the client and only while open. */
export const selectPortalPlan = (isClient: boolean, open: boolean) => ({
  mount: isClient && open,
  serverMarkup: isClient ? undefined : '',
});

/** Skeleton first, resolved options after. */
export async function* selectStream(
  options: Promise<readonly string[]>,
): AsyncGenerator<string> {
  yield '<div data-skeleton></div>';
  const resolved = await options;
  yield `<ul>${resolved.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ul>`;
}

/** Island: queue early interactions and replay them after hydration. */
export function selectIsland(hydrate: () => (event: string) => void) {
  let handler: ((event: string) => void) | undefined;
  const queue: string[] = [];
  return {
    dispatch(event: string) {
      if (handler) handler(event);
      else queue.push(event);
    },
    hydrate() {
      handler = hydrate();
      const replayed = queue.splice(0);
      replayed.forEach((event) => handler?.(event));
      return replayed;
    },
    get hydrated() {
      return handler !== undefined;
    },
  };
}

export const selectThemeSheet = (
  parts: readonly string[],
  tokens: Record<string, string>,
) =>
  [
    `:host {${Object.entries(tokens)
      .map(([k, v]) => ` --war-select-${k}: ${v};`)
      .join('')} }`,
    ...parts.map((p) => `war-select::part(${p}) { }`),
  ].join('\n');

/** Registries keep tag names and id namespaces apart between bundles. */
export function selectCreateRegistry(namespace: string) {
  const tags = new Set<string>();
  let counter = 0;
  return {
    tag: (name: string) => `${namespace}-${name}`,
    define(name: string) {
      const tag = `${namespace}-${name}`;
      if (tags.has(tag)) return false;
      tags.add(tag);
      return true;
    },
    nextId: () => `${namespace}-${(counter += 1)}`,
    tags: () => [...tags],
  };
}

/** Contract an adapter must satisfy; returns one result per check. */
export function selectAdapterConformance(
  make: () => {
    select: (i: number) => void;
    value: () => string | undefined;
    open: () => boolean;
    toggle: () => void;
  },
) {
  const checks: [string, () => boolean][] = [
    ['starts without a value', () => make().value() === undefined],
    [
      'select sets the value',
      () => {
        const a = make();
        a.select(1);
        return a.value() === 'b';
      },
    ],
    [
      'toggle opens',
      () => {
        const a = make();
        a.toggle();
        return a.open();
      },
    ],
    [
      'toggle twice closes',
      () => {
        const a = make();
        a.toggle();
        a.toggle();
        return !a.open();
      },
    ],
  ];
  return checks.map(([name, run]) => ({ name, pass: run() }));
}

/** Dev warnings; the production variant is a no-op. */
export function selectCreateDiagnostics(dev: boolean) {
  const warnings: string[] = [];
  return {
    warnings,
    check(input: {
      label?: string;
      value?: unknown;
      values?: readonly unknown[];
    }) {
      if (!dev) return;
      if (!input.label) warnings.push('Missing accessible name');
      if (
        input.value !== undefined &&
        input.values &&
        !input.values.includes(input.value)
      )
        warnings.push(
          `Value ${JSON.stringify(input.value)} is not in the options`,
        );
    },
  };
}

/** Native form participation: FormData entries, reset and required validity. */
export function selectFormEntries(
  name: string,
  value: readonly string[] | string | undefined,
): [string, string][] {
  if (value === undefined) return [];
  const list: readonly string[] = typeof value === 'string' ? [value] : value;
  return list.map((v): [string, string] => [name, v]);
}

export const selectFormValid = (
  required: boolean,
  value: readonly string[] | string | undefined,
) =>
  !required ||
  (Array.isArray(value)
    ? value.length > 0
    : value !== undefined && value !== '');

/** Entry points with their gzip cost; features are separate and side-effect free. */
export const selectEntryPoints = [
  { entry: 'core', gzip: 4200, sideEffects: false },
  { entry: 'virtual', gzip: 1800, sideEffects: false },
  { entry: 'async', gzip: 1500, sideEffects: false },
  { entry: 'creatable', gzip: 900, sideEffects: false },
] as const;

export const selectEntryCost = (entries: readonly string[]) =>
  selectEntryPoints
    .filter((e) => entries.includes(e.entry))
    .reduce((s, e) => s + e.gzip, 0);
