import {
  cascadingSelectBuildTree,
  cascadingSelectParseOne,
  cascadingSelectPathText,
  type CascadingTreeConfig,
  type CascadingValueMode,
} from './cascading-model.js';
import type { WarCascadingSelect } from './war-cascading-select.js';

export interface CascadingFormAdapter<T = unknown> {
  getValue(): T;
  setValue(value: T): void;
  onChange(listener: (value: T) => void): () => void;
  readonly touched: boolean;
  readonly dirty: boolean;
  reset(): void;
}

/** Connects an element to a form library: value, touched, dirty and reset. */
export function cascadingSelectFormAdapter<T = unknown>(
  element: WarCascadingSelect,
): CascadingFormAdapter<T> {
  let touched = false;
  element.addEventListener('focusout', () => {
    touched = true;
  });
  return {
    getValue: () => element.value as T,
    setValue: (value) => element.setValue(value),
    onChange(listener) {
      const handler = (event: Event) =>
        listener((event as CustomEvent<{ value: T }>).detail.value);
      element.addEventListener('war-change', handler);
      return () => element.removeEventListener('war-change', handler);
    },
    get touched() {
      return touched;
    },
    get dirty() {
      return element.dirty;
    },
    reset: () => element.reset(),
  };
}

/** Plain text of a value for server rendering, before the element upgrades. */
export function cascadingSelectStaticText(
  options: readonly unknown[],
  value: unknown,
  config: CascadingTreeConfig & {
    valueMode?: CascadingValueMode;
    separator?: string;
    placeholder?: string;
  } = {},
): string {
  const tree = cascadingSelectBuildTree(options, config);
  const node = cascadingSelectParseOne(
    tree.roots,
    value,
    config.valueMode ?? 'path',
  );
  return node
    ? cascadingSelectPathText(node, config.separator ?? ' / ')
    : (config.placeholder ?? '');
}
