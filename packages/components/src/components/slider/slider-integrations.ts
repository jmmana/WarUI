export interface WarSliderFormControlElement extends HTMLElement {
  value: number | string | Date | null;
  defaultValue: number | string | Date | null;
  name: string;
  disabled: boolean;
  readOnly: boolean;
  dirty: boolean;
  touched: boolean;
  pristine: boolean;
  untouched: boolean;
  validationErrors: readonly string[];
  validationMessage: string;
  states: { dragging: boolean; pressed: boolean; focused: boolean; hover: boolean };
  getValue(): number | string | Date;
  getRawValue(): number;
  reset(): void;
  validate(options?: { show?: boolean; silent?: boolean }): Promise<boolean> | boolean;
  updateComplete: Promise<boolean>;
}

export interface WarSliderFormControlSnapshot<
  T = number | string | Date | null,
> {
  value: T;
  rawValue: number;
  dirty: boolean;
  touched: boolean;
  pristine: boolean;
  untouched: boolean;
  valid: boolean;
  errors: readonly string[];
}

export interface WarSliderFormBindingOptions<
  T = number | string | Date | null,
> {
  onChange?: (snapshot: WarSliderFormControlSnapshot<T>) => void;
  onBlur?: (snapshot: WarSliderFormControlSnapshot<T>) => void;
  onDirtyChange?: (dirty: boolean) => void;
  onReset?: (snapshot: WarSliderFormControlSnapshot<T>) => void;
}

export interface WarSliderFormBinding<T = number | string | Date | null> {
  getSnapshot(): WarSliderFormControlSnapshot<T>;
  setValue(next: T): boolean;
  reset(): void;
  validate(): Promise<boolean>;
  destroy(): void;
}

function snapshotOf<T>(
  el: WarSliderFormControlElement,
): WarSliderFormControlSnapshot<T> {
  const errors = el.validationErrors;
  return {
    value: el.getValue() as T,
    rawValue: el.getRawValue(),
    dirty: el.dirty,
    touched: el.touched,
    pristine: el.pristine,
    untouched: el.untouched,
    valid: errors.length === 0,
    errors,
  };
}

interface FormBindingState<T> {
  lastDirty: boolean;
  pending: { hasValue: boolean; value: T | undefined };
}

/** Reports a dirty-state change to the binding callback. */
function notifyFormDirty<T>(
  el: WarSliderFormControlElement,
  options: WarSliderFormBindingOptions<T>,
  state: FormBindingState<T>,
): void {
  const nextDirty = el.dirty;
  if (nextDirty !== state.lastDirty) {
    state.lastDirty = nextDirty;
    options.onDirtyChange?.(nextDirty);
  }
}

/** Applies the external value that was deferred while the user was dragging. */
function flushPendingExternal<T>(
  el: WarSliderFormControlElement,
  state: FormBindingState<T>,
): void {
  if (state.pending.hasValue) {
    const next = state.pending.value;
    state.pending = { hasValue: false, value: undefined };
    el.value = next as number | string | Date | null;
  }
}

/** Writes an external value now, or defers it while the user is dragging. */
function writeExternalValue<T>(
  el: WarSliderFormControlElement,
  options: WarSliderFormBindingOptions<T>,
  state: FormBindingState<T>,
  next: T,
): boolean {
  if (el.states.dragging || el.states.pressed) {
    state.pending = { hasValue: true, value: next };
    return false;
  }
  state.pending = { hasValue: false, value: undefined };
  el.value = next as number | string | Date | null;
  notifyFormDirty(el, options, state);
  return true;
}

/**
 * Connects a `<war-slider>` to an Angular `FormControl` / `ngModel` or generic
 * form controller without glue code, keeping dirty/touched/errors synced and
 * deferring external writes while the user is actively dragging.
 */
export function bindWarSliderFormControl<T = number | string | Date | null>(
  el: WarSliderFormControlElement,
  options: WarSliderFormBindingOptions<T> = {},
): WarSliderFormBinding<T> {
  const state: FormBindingState<T> = {
    lastDirty: el.dirty,
    pending: { hasValue: false, value: undefined },
  };
  const onChange = () => {
    notifyFormDirty(el, options, state);
    options.onChange?.(snapshotOf<T>(el));
  };
  const onBlur = () => {
    options.onBlur?.(snapshotOf<T>(el));
  };
  const onInputEnd = () => flushPendingExternal(el, state);
  const listeners: Array<[string, () => void]> = [
    ['war-slider-input', onChange],
    ['war-slider-change', onChange],
    ['war-slider-blur', onBlur],
    ['war-slider-input-end', onInputEnd],
  ];
  for (const [type, listener] of listeners) el.addEventListener(type, listener);

  return {
    getSnapshot: () => snapshotOf<T>(el),
    setValue: (next: T): boolean => writeExternalValue(el, options, state, next),
    reset(): void {
      state.pending = { hasValue: false, value: undefined };
      el.reset();
      notifyFormDirty(el, options, state);
      options.onReset?.(snapshotOf<T>(el));
    },
    async validate(): Promise<boolean> {
      return await el.validate({ show: true });
    },
    destroy(): void {
      for (const [type, listener] of listeners) el.removeEventListener(type, listener);
    },
  };
}

export interface WarSliderHookFormField {
  name: string;
  value: number | string | Date | null;
  onSliderChange: (event: CustomEvent<{ value: number | string | Date }>) => void;
  onSliderBlur: () => void;
  register: (node: WarSliderFormControlElement | null) => () => void;
}

/**
 * Produces React Hook Form `register` / `Controller` compatible props and a ref
 * registrar that bridges `war-slider-change` and `war-slider-blur` cleanly.
 */
export function createWarSliderHookFormBinding(options: {
  name: string;
  defaultValue?: number | string | Date | null;
  onChange?: (value: number | string | Date) => void;
  onBlur?: () => void;
}): WarSliderHookFormField {
  let currentValue: number | string | Date | null = options.defaultValue ?? null;
  const onSliderChange = (
    event: CustomEvent<{ value: number | string | Date }>,
  ) => {
    if (event.detail?.value !== undefined) {
      currentValue = event.detail.value;
      options.onChange?.(event.detail.value);
    } else if (currentValue !== null) {
      options.onChange?.(currentValue);
    }
  };
  const onSliderBlur = () => {
    options.onBlur?.();
  };

  return {
    name: options.name,
    get value() {
      return currentValue;
    },
    onSliderChange,
    onSliderBlur,
    register(node: WarSliderFormControlElement | null) {
      if (!node) return () => {};
      node.name = options.name;
      if (options.defaultValue !== undefined && node.value === null) {
        node.defaultValue = options.defaultValue;
      }
      const handleChange = (e: Event) =>
        onSliderChange(e as CustomEvent<{ value: number | string | Date }>);
      const handleBlur = () => onSliderBlur();
      node.addEventListener('war-slider-change', handleChange);
      node.addEventListener('war-slider-blur', handleBlur);
      return () => {
        node.removeEventListener('war-slider-change', handleChange);
        node.removeEventListener('war-slider-blur', handleBlur);
      };
    },
  };
}

export interface WarSliderStoreLike<TState> {
  getState(): TState;
  subscribe(listener: (state: TState) => void): () => void;
  setState(
    partial: Partial<TState> | ((prev: TState) => Partial<TState>),
  ): void;
}

interface StoreBindingState {
  isSyncing: boolean;
  queued: { hasValue: boolean; value: number | string | Date | null };
}

/** Writes a store value to the element while suppressing the echo back to the store. */
function writeStoreValue(
  el: WarSliderFormControlElement,
  state: StoreBindingState,
  next: number | string | Date | null,
): void {
  state.isSyncing = true;
  try {
    el.value = next;
  } finally {
    state.isSyncing = false;
  }
}

/**
 * Two-way binds `<war-slider>` to a Pinia/Zustand/Redux-style store with loop
 * prevention and drag-safe deferral so external store updates never fight active drags.
 */
export function bindWarSliderStore<TState>(
  el: WarSliderFormControlElement,
  store: WarSliderStoreLike<TState>,
  selector: (state: TState) => number | string | Date | null,
  updater: (
    value: number | string | Date,
    prev: TState,
  ) => Partial<TState>,
): () => void {
  const state: StoreBindingState = {
    isSyncing: false,
    queued: { hasValue: false, value: null },
  };
  const applyFromStore = (storeState: TState) => {
    const next = selector(storeState);
    if (el.states.dragging || el.states.pressed) {
      state.queued = { hasValue: true, value: next };
      return;
    }
    if (next === el.getValue()) return;
    writeStoreValue(el, state, next);
  };

  applyFromStore(store.getState());
  const unsubscribe = store.subscribe(applyFromStore);
  const onUserEvent = () => {
    if (state.isSyncing) return;
    const val = el.getValue();
    store.setState((prev) => updater(val, prev));
  };
  const onInputEnd = () => {
    if (state.queued.hasValue) {
      const next = state.queued.value;
      state.queued = { hasValue: false, value: null };
      writeStoreValue(el, state, next);
    }
  };
  const listeners: Array<[string, () => void]> = [
    ['war-slider-input', onUserEvent],
    ['war-slider-change', onUserEvent],
    ['war-slider-input-end', onInputEnd],
  ];
  for (const [type, listener] of listeners) el.addEventListener(type, listener);

  return () => {
    unsubscribe();
    for (const [type, listener] of listeners) el.removeEventListener(type, listener);
  };
}
