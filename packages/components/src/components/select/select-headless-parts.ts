import { selectCreateController } from './select-headless-controller.js';

type Handler = (event: {
  defaultPrevented?: boolean;
  preventInternal?: boolean;
}) => void;


/** Chains handlers; a user handler may set `preventInternal` to skip the internal one. */
export function selectMergeProps(
  internal: Record<string, unknown>,
  user: Record<string, unknown>,
): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...internal, ...user };
  for (const key of Object.keys(user)) {
    const a = internal[key];
    const b = user[key];
    if (
      /^on[A-Z]/.test(key) &&
      typeof a === 'function' &&
      typeof b === 'function'
    ) {
      merged[key] = (event: Parameters<Handler>[0]) => {
        (b as Handler)(event);
        if (!event.preventInternal) (a as Handler)(event);
      };
    }
  }
  if (internal.id && user.id) merged.id = user.id;
  return merged;
}


export type SelectPartName =
  | 'Root'
  | 'Trigger'
  | 'Value'
  | 'Listbox'
  | 'Option'
  | 'Label'
  | 'Group'
  | 'GroupLabel'
  | 'Input'
  | 'TagList'
  | 'Tag'
  | 'TagRemove';


/** Props every compound part receives from the shared controller. */
export function selectPartProps<T>(
  part: SelectPartName,
  controller: ReturnType<typeof selectCreateController<T>>,
  index = 0,
): Record<string, unknown> {
  const s = controller.getSnapshot();
  switch (part) {
    case 'Trigger':
      return controller.getTriggerProps();
    case 'Listbox':
      return controller.getListboxProps();
    case 'Option':
      return controller.getOptionProps(index);
    case 'Label':
      return controller.getLabelProps();
    case 'Group':
      return { role: 'group', 'aria-labelledby': `group-${index}-label` };
    case 'GroupLabel':
      return { id: `group-${index}-label`, role: 'presentation' };
    case 'Input':
      return {
        role: 'combobox',
        value: s.inputValue,
        'aria-autocomplete': 'list',
      };
    case 'TagList':
      return { role: 'list' };
    case 'Tag':
      return { role: 'listitem', tabIndex: 0 };
    case 'TagRemove':
      return { type: 'button', 'aria-label': 'Remove', tabIndex: 0 };
    case 'Value':
      return { 'data-placeholder': s.selectedItem === undefined };
    default:
      return { 'data-open': s.isOpen };
  }
}


/** Replaces a part by slot and adds slotProps. */
export function selectResolveSlots<T extends string>(
  defaults: Record<T, string>,
  slots: Partial<Record<T, string>> = {},
  slotProps: Partial<Record<T, Record<string, string>>> = {},
) {
  return Object.fromEntries(
    (Object.keys(defaults) as T[]).map((k) => [
      k,
      { component: slots[k] ?? defaults[k], props: slotProps[k] ?? {} },
    ]),
  ) as Record<T, { component: string; props: Record<string, string> }>;
}


export interface SelectOptionState {
  selected: boolean;
  highlighted: boolean;
  disabled: boolean;
  ranges: [number, number][];
}


export const selectRenderOptions = <T>(
  controller: ReturnType<typeof selectCreateController<T>>,
  render: (item: T, state: SelectOptionState) => string,
  disabled: (item: T) => boolean = () => false,
) => {
  const s = controller.getSnapshot();
  return controller.visible().map(({ item, index, ranges }) =>
    render(item, {
      selected: s.selectedItem === item,
      highlighted: s.highlightedIndex === index,
      disabled: disabled(item),
      ranges,
    }),
  );
};


export const selectRenderValue = <T>(
  selected: readonly T[],
  label: (item: T) => string,
  placeholder = 'Select',
  summaryAfter = 2,
) =>
  selected.length === 0
    ? placeholder
    : selected.length <= summaryAfter
      ? selected.map(label).join(', ')
      : `${selected.length} selected`;
