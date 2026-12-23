import type { WarColorPicker } from './war-color-picker.js';

/**
 * Framework adapters as plain helpers (COLO-A07-F18 to F21). They hold no
 * framework import, so the generated wrappers stay untouched: an Angular
 * directive, a React Hook Form field, a Vue model and a Svelte action each
 * delegate to the function of the same name.
 */
type Listener = (value: string | null) => void;

export interface WarColorPickerValueAccessor {
  writeValue(value: unknown): void;
  registerOnChange(fn: Listener): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(disabled: boolean): void;
  validate(): { required?: true; color?: { message: string } } | null;
  dispose(): void;
}

const text = (value: unknown): string =>
  typeof value === 'string' ? value : JSON.stringify(value);
const empty = (value: unknown) =>
  value === null || value === undefined || value === '';

/** Writes a model value without emitting, even when disabled or read-only. */
function writeAccessorValue(element: WarColorPicker, next: unknown): void {
  // The model may write while the control is disabled or read-only.
  const { disabled, readonly } = element;
  element.disabled = false;
  element.readonly = false;
  element.setValue(empty(next) ? null : text(next), { emit: false });
  element.disabled = disabled;
  element.readonly = readonly;
}

/** Reports the required and colour validation errors of the element. */
function validateAccessor(
  element: WarColorPicker,
): { required?: true; color?: { message: string } } | null {
  if (element.required && (element as unknown as { empty: boolean }).empty)
    return { required: true };
  const failing = element.validationMessage;
  return failing ? { color: { message: failing } } : null;
}

/** Angular ControlValueAccessor and Validator behaviour for one picker element. */
export function createValueAccessor(
  element: WarColorPicker,
  options: { updateOn?: 'change' | 'blur' } = {},
): WarColorPickerValueAccessor {
  let onChange: Listener = () => undefined;
  let onTouched = () => undefined as void;
  let latest: string | null = null;
  const value = () =>
    (element as unknown as { empty: boolean }).empty
      ? null
      : element.currentValue;
  const changed = () => {
    latest = value();
    if (options.updateOn !== 'blur') onChange(latest);
  };
  const blurred = () => {
    if (options.updateOn === 'blur') onChange(latest ?? value());
    onTouched();
  };
  element.addEventListener('valueChange', changed);
  element.addEventListener('focusout', blurred);
  return {
    // writeValue never emits: the model already holds this value.
    writeValue(next) {
      writeAccessorValue(element, next);
    },
    registerOnChange(fn) {
      onChange = fn;
    },
    registerOnTouched(fn) {
      onTouched = fn;
    },
    setDisabledState(disabled) {
      element.disabled = disabled;
    },
    validate() {
      return validateAccessor(element);
    },
    dispose() {
      element.removeEventListener('valueChange', changed);
      element.removeEventListener('focusout', blurred);
    },
  };
}

export interface HookFormField {
  value: unknown;
  onChange(value: unknown): void;
  onBlur(): void;
  ref?(instance: unknown): void;
  name?: string;
}

/** Props for a React wrapper: `<WarColorPicker {...fieldProps(field)} />`. */
export function fieldProps(field: HookFormField) {
  return {
    value: empty(field.value) ? undefined : text(field.value),
    name: field.name,
    onValueChange: (detail: { value: string }) => field.onChange(detail.value),
    onBlur: () => field.onBlur(),
    ref: (instance: unknown) => field.ref?.(instance),
  };
}

/** Moves focus to the picker so react-hook-form can focus an invalid field. */
export function focusPicker(element: WarColorPicker | null | undefined): void {
  const target = element?.shadowRoot?.querySelector<HTMLElement>(
    '[role="slider"], input, button',
  );
  (target ?? element)?.focus?.();
}

export interface VueModel {
  modelValue: string | undefined;
  onValueChange(event: CustomEvent<{ value: string }>): void;
}

/**
 * Vue v-model helper. With `lazy`, update:modelValue is emitted only for
 * committed values; external model changes never echo back.
 */
export function vueModel(
  element: WarColorPicker,
  emit: (event: string, value: string) => void,
  options: { lazy?: boolean; name?: string } = {},
): () => void {
  const event = `update:${options.name ?? 'modelValue'}`;
  if (options.lazy) element.changeTiming = 'commit';
  const handler = (e: Event) =>
    emit(event, (e as CustomEvent<{ value: string }>).detail.value);
  element.addEventListener('valueChange', handler);
  return () => element.removeEventListener('valueChange', handler);
}

/** Svelte action: `<war-color-picker use:bindValue={{ value, update }} />`. */
export function bindValue(
  node: WarColorPicker,
  params: { value?: string; update(value: string): void },
) {
  let current = params;
  const handler = (e: Event) =>
    current.update((e as CustomEvent<{ value: string }>).detail.value);
  node.addEventListener('valueChange', handler);
  if (current.value !== undefined)
    node.setValue(current.value, { emit: false });
  return {
    update(next: typeof params) {
      current = next;
      if (next.value !== undefined && next.value !== node.currentValue)
        node.setValue(next.value, { emit: false });
    },
    destroy() {
      node.removeEventListener('valueChange', handler);
    },
  };
}
