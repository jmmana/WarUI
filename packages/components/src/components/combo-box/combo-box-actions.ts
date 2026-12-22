import type { OptionItem } from '@warlockcode/warui-core/listbox/options';

export const MORE = 'war-load-more';
export const ACTIONS = ['war-create', 'war-select-all', MORE];

export const CREATE = 'war-create';
export const ALL = 'war-select-all';

/** Builds the list row for an action such as create or select all. */
export const createAction = (id: string, label: string): OptionItem<unknown> =>
  ({
    id,
    label,
    value: id,
    item: id,
    index: -1,
    disabled: false,
  }) as unknown as OptionItem<unknown>;
