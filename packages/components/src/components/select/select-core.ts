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
    select: (index) =>
      applyOptionChoice(config, controlled, snapshot, commit, index),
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

type CoreValue<TValue, TMulti extends boolean> = TMulti extends true
  ? TValue[]
  : TValue | undefined;

/** Chooses the option at an index, toggling it when multiple, and commits. */
function applyOptionChoice<TOption, TValue, TMulti extends boolean>(
  config: SelectCoreOptions<TOption, TValue, TMulti>,
  controlled: boolean,
  snapshot: SelectCoreSnapshot<CoreValue<TValue, TMulti>>,
  commit: (next: Partial<SelectCoreSnapshot<CoreValue<TValue, TMulti>>>) => void,
  index: number,
): void {
    const option = config.options[index];
    if (option === undefined) return;
    const id = config.getValue(option);
    let value: CoreValue<TValue, TMulti>;
    if (config.multiple) {
      const current = snapshot.value as TValue[];
      value = (
        current.includes(id)
          ? current.filter((v) => v !== id)
          : [...current, id]
      ) as CoreValue<TValue, TMulti>;
    } else value = id as unknown as CoreValue<TValue, TMulti>;
    config.onChange?.(value);
    commit(
      controlled
        ? { open: config.multiple === true }
        : { value, open: config.multiple === true },
    );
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
export { selectSignal, selectParityMatrix, selectCreateIds } from './select-core-signals.js';
export type { SelectServerProps } from './select-core-server.js';
export { selectRenderServer, selectHydrationMatches, selectPortalPlan, selectStream, selectIsland, selectThemeSheet } from './select-core-server.js';
export { selectCreateRegistry, selectAdapterConformance, selectCreateDiagnostics, selectFormEntries, selectFormValid, selectEntryPoints, selectEntryCost } from './select-core-diagnostics.js';
