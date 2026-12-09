import type { WarSlider } from './war-slider.js';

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

/**
 * Connects a `<war-slider>` to an Angular `FormControl` / `ngModel` or generic
 * form controller without glue code, keeping dirty/touched/errors synced and
 * deferring external writes while the user is actively dragging.
 */
export function bindWarSliderFormControl<T = number | string | Date | null>(
  el: WarSliderFormControlElement,
  options: WarSliderFormBindingOptions<T> = {},
): WarSliderFormBinding<T> {
  let lastDirty = el.dirty;
  let pendingExternal: { hasValue: boolean; value: T | undefined } = {
    hasValue: false,
    value: undefined,
  };

  const notifyDirty = () => {
    const nextDirty = el.dirty;
    if (nextDirty !== lastDirty) {
      lastDirty = nextDirty;
      options.onDirtyChange?.(nextDirty);
    }
  };

  const onInput = () => {
    notifyDirty();
    options.onChange?.(snapshotOf<T>(el));
  };

  const onChange = () => {
    notifyDirty();
    options.onChange?.(snapshotOf<T>(el));
  };

  const onBlur = () => {
    options.onBlur?.(snapshotOf<T>(el));
  };

  const onInputEnd = () => {
    if (pendingExternal.hasValue) {
      const next = pendingExternal.value;
      pendingExternal = { hasValue: false, value: undefined };
      el.value = next as number | string | Date | null;
    }
  };

  el.addEventListener('war-slider-input', onInput);
  el.addEventListener('war-slider-change', onChange);
  el.addEventListener('war-slider-blur', onBlur);
  el.addEventListener('war-slider-input-end', onInputEnd);

  return {
    getSnapshot: () => snapshotOf<T>(el),
    setValue(next: T): boolean {
      if (el.states.dragging || el.states.pressed) {
        pendingExternal = { hasValue: true, value: next };
        return false;
      }
      pendingExternal = { hasValue: false, value: undefined };
      el.value = next as number | string | Date | null;
      notifyDirty();
      return true;
    },
    reset(): void {
      pendingExternal = { hasValue: false, value: undefined };
      el.reset();
      notifyDirty();
      options.onReset?.(snapshotOf<T>(el));
    },
    async validate(): Promise<boolean> {
      return await el.validate({ show: true });
    },
    destroy(): void {
      el.removeEventListener('war-slider-input', onInput);
      el.removeEventListener('war-slider-change', onChange);
      el.removeEventListener('war-slider-blur', onBlur);
      el.removeEventListener('war-slider-input-end', onInputEnd);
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
  let syncingFromStore = false;
  let queuedStoreValue: { hasValue: boolean; value: number | string | Date | null } = {
    hasValue: false,
    value: null,
  };

  const applyFromStore = (state: TState) => {
    const next = selector(state);
    if (el.states.dragging || el.states.pressed) {
      queuedStoreValue = { hasValue: true, value: next };
      return;
    }
    if (next === el.getValue()) return;
    syncingFromStore = true;
    try {
      el.value = next;
    } finally {
      syncingFromStore = false;
    }
  };

  applyFromStore(store.getState());
  const unsubscribe = store.subscribe(applyFromStore);

  const onUserEvent = () => {
    if (syncingFromStore) return;
    const val = el.getValue();
    store.setState((prev) => updater(val, prev));
  };

  const onInputEnd = () => {
    if (queuedStoreValue.hasValue) {
      const next = queuedStoreValue.value;
      queuedStoreValue = { hasValue: false, value: null };
      syncingFromStore = true;
      try {
        el.value = next;
      } finally {
        syncingFromStore = false;
      }
    }
  };

  el.addEventListener('war-slider-input', onUserEvent);
  el.addEventListener('war-slider-change', onUserEvent);
  el.addEventListener('war-slider-input-end', onInputEnd);

  return () => {
    unsubscribe();
    el.removeEventListener('war-slider-input', onUserEvent);
    el.removeEventListener('war-slider-change', onUserEvent);
    el.removeEventListener('war-slider-input-end', onInputEnd);
  };
}

/**
 * Lazily imports `WarSlider` via dynamic `import()` and registers it under the
 * default or custom tag/prefix, safe for code-splitting and CDN ESM usage.
 */
export async function loadWarSlider(
  options: {
    tagName?: string;
    prefix?: string;
    registry?: CustomElementRegistry;
  } = {},
): Promise<typeof WarSlider> {
  const mod = await import('./war-slider.js');
  const tag = options.tagName
    ? options.tagName
    : options.prefix
      ? `${options.prefix}-slider`
      : 'war-slider';
  mod.registerWarSliderAs(tag, { registry: options.registry });
  return mod.WarSlider;
}
