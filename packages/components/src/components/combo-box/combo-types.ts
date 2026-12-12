/** The value type for a selection mode: `T | null` for single, `T[]` for multiple. */
export type InferValue<
  TValue,
  TMultiple extends boolean,
> = TMultiple extends true ? TValue[] : TValue | null;

/** What an item template receives. */
export interface ItemRenderContext<TItem> {
  item: TItem;
  label: string;
  selected: boolean;
  active: boolean;
  query: string;
}

/** Typed props for the generic signature `WarComboBox<TItem, TValue, TMultiple>`. */
export interface WarComboBoxProps<
  TItem,
  TValue = TItem,
  TMultiple extends boolean = false,
> {
  options: readonly TItem[];
  multiple?: TMultiple;
  /** Maps an item to its value. Required when `TValue` differs from `TItem`. */
  valueSelector?: (item: TItem) => TValue;
  textSelector?: (item: TItem) => string;
  value?: InferValue<TValue, TMultiple>;
  onChange?: (value: InferValue<TValue, TMultiple>) => void;
  itemTemplate?: (context: ItemRenderContext<TItem>) => unknown;
}

/** Imperative handle exposed through a ref. */
export interface WarComboBoxHandle<TValue = unknown> {
  show(): void;
  hide(): void;
  clear(): void;
  focus(): void;
  readonly selectedValues: readonly TValue[];
}

/** Applies the generic signature to the element's loosely typed API. */
export function typedComboBox<
  TItem,
  TValue = TItem,
  TMultiple extends boolean = false,
>(
  element: HTMLElement & {
    options: unknown;
    multiple: boolean;
    value: unknown;
    values: unknown;
    textAccessor?: unknown;
    valueAccessor?: unknown;
    addEventListener(type: string, listener: (e: Event) => void): void;
  },
  props: WarComboBoxProps<TItem, TValue, TMultiple>,
): () => void {
  element.options = props.options;
  element.multiple = props.multiple === true;
  if (props.valueSelector) element.valueAccessor = props.valueSelector;
  if (props.textSelector) element.textAccessor = props.textSelector;
  if (props.value !== undefined)
    if (props.multiple) element.values = props.value;
    else element.value = props.value;
  const listener = (event: Event) => {
    const detail = (event as CustomEvent<{ value: unknown }>).detail.value;
    props.onChange?.(detail as InferValue<TValue, TMultiple>);
  };
  element.addEventListener('war-change', listener);
  return () => element.removeEventListener?.('war-change', listener);
}
