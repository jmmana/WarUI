import type { WarTextArea } from './war-text-area.js';
import type {
  WarTextAreaAdapter,
  WarTextAreaBinding,
} from './text-area-framework-adapters.js';
import { createTextAreaListener } from './text-area-framework-events.js';

/** Applies defined binding fields onto a `WarTextArea` instance; absent fields are left untouched. */
export function applyTextAreaBinding<TMeta = unknown>(
  element: WarTextArea,
  model: WarTextAreaBinding<TMeta>,
): void {
  if (model.defaultValue !== undefined)
    element.defaultValue = model.defaultValue;
  if (model.value !== undefined) element.value = model.value;
  if (model.name !== undefined) element.name = model.name;
  if (model.label !== undefined) element.label = model.label;
  if (model.placeholder !== undefined) element.placeholder = model.placeholder;
  if (model.disabled !== undefined) element.disabled = model.disabled;
  if (model.readOnly !== undefined) element.readOnly = model.readOnly;
  if (model.required !== undefined) element.required = model.required;
  if (model.error !== undefined) element.error = model.error;
  if (model.hint !== undefined) element.hint = model.hint;
  if (model.success !== undefined) element.success = model.success;
  if (model.warn !== undefined) element.warn = model.warn;
  if (model.maxLength !== undefined) element.maxLength = model.maxLength;
  if (model.rows !== undefined) element.rows = model.rows;
  if (model.variant !== undefined) element.variant = model.variant;
  if (model.size !== undefined) element.size = model.size;
  if (model.locale !== undefined) element.locale = model.locale;
  if (model.dir !== undefined) element.dir = model.dir;
}

/** Extracts the current `WarTextAreaBinding` from a `WarTextArea` instance. */
export function getTextAreaBinding(element: WarTextArea): WarTextAreaBinding {
  return {
    value: element.value,
    defaultValue: element.defaultValue,
    name: element.name,
    label: element.label,
    placeholder: element.placeholder,
    disabled: element.disabled,
    readOnly: element.readOnly,
    required: element.required,
    error: element.error,
    hint: element.hint,
    success: element.success,
    warn: element.warn,
    maxLength: element.maxLength,
    rows: element.rows,
    variant: element.variant,
    size: element.size,
    locale: element.locale,
  };
}

/** Connects a `WarTextArea` element to a data adapter with two-way synchronization. */
export function createTextAreaAdapterBinding<TData, TMeta = unknown>(
  element: WarTextArea,
  adapter: WarTextAreaAdapter<TData, TMeta>,
  initialData: TData,
  onChange?: (nextData: TData, model: WarTextAreaBinding<TMeta>) => void,
): {
  setData(data: TData): void;
  getData(): TData;
  destroy(): void;
} {
  let current = initialData;
  const syncFromData = (data: TData): void => {
    current = data;
    applyTextAreaBinding(element, adapter.toModel(data));
  };
  syncFromData(initialData);

  const handleUpdate = (): void => {
    const model = getTextAreaBinding(element) as WarTextAreaBinding<TMeta>;
    current = adapter.fromModel(model, current);
    onChange?.(current, model);
  };

  const stopInput = createTextAreaListener(
    element,
    'war-text-area-input',
    handleUpdate,
  );
  const stopChange = createTextAreaListener(element, 'war-change', handleUpdate);

  return {
    setData: syncFromData,
    getData: () => {
      const model = getTextAreaBinding(element) as WarTextAreaBinding<TMeta>;
      current = adapter.fromModel(model, current);
      return current;
    },
    destroy: () => {
      stopInput();
      stopChange();
    },
  };
}

export { getTextAreaBinding as readTextAreaBinding };

export { createTextAreaAdapterBinding as bindTextAreaAdapter };
