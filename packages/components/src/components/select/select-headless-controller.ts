import { type SelectMiddleware, type SelectFilterStrategy, type SelectHeadlessState, type SelectProposedChange, type SelectChangeType } from './select-headless-filters.js';
import {
  applyHighlightMove,
  applyItemSelection,
  applyStateChange,
  createControllerCore,
  getControllerProps,
  getEffectiveState,
  getVisibleRows,
  handlePluginHook,
} from './select-headless-state.js';

export interface SelectPlugin<T> {
  name: string;
  order?: number;
  init?: () => void;
  open?: () => void;
  close?: () => void;
  select?: (item: T) => void;
  destroy?: () => void;
  data?: SelectMiddleware<T>;
  filter?: SelectFilterStrategy;
  keys?: Record<string, string>;
  decorate?: (label: string) => string;
}


export const selectDefinePlugin = <T>(
  plugin: SelectPlugin<T>,
): SelectPlugin<T> => plugin;


export interface SelectControllerOptions<T> {
  items: readonly T[];
  itemToString?: (item: T) => string;
  itemToKey?: (item: T) => string;
  defaults?: Partial<SelectHeadlessState<T>>;
  /** Controlled slices; the controller never changes these itself. */
  controlled?: Partial<SelectHeadlessState<T>>;
  filter?: SelectFilterStrategy;
  stateReducer?: (
    state: SelectHeadlessState<T>,
    proposed: SelectProposedChange<T>,
  ) => SelectHeadlessState<T>;
  onStateChange?: (change: {
    type: SelectChangeType;
    changes: Partial<SelectHeadlessState<T>>;
  }) => void;
  plugins?: readonly SelectPlugin<T>[];
  columns?: number;
  id?: string;
}


/** Framework-free state machine with subscribe and getSnapshot. */
export function selectCreateController<T>(options: SelectControllerOptions<T>) {
  const core = createControllerCore(options);
  const { listeners } = core;
  const id = options.id ?? 'war-select';
  const apply = (
    type: SelectChangeType,
    changes: Partial<SelectHeadlessState<T>>,
  ) => applyStateChange(core, type, changes);
  handlePluginHook(core, 'init');
  const controller = {
    getSnapshot: () => core.snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    open() {
      apply('open', {
        isOpen: true,
        highlightedIndex: Math.max(0, getEffectiveState(core).highlightedIndex),
      });
      handlePluginHook(core, 'open');
    },
    close() {
      apply('close', { isOpen: false, highlightedIndex: -1 });
      handlePluginHook(core, 'close');
    },
    toggle() {
      if (getEffectiveState(core).isOpen) controller.close();
      else controller.open();
    },
    selectItem: (index: number) => applyItemSelection(core, index),
    clear: () => apply('clear', { selectedItem: undefined, inputValue: '' }),
    highlightIndex: (index: number) =>
      apply('highlight', { highlightedIndex: index }),
    setInputValue: (inputValue: string) =>
      apply('input', { inputValue, isOpen: true }),
    move: (by: number) => applyHighlightMove(core, by),
    visible: () => getVisibleRows(core),
    destroy: () => handlePluginHook(core, 'destroy'),
    ...getControllerProps(core, id),
    total: () => options.items.length,
  };
  return controller;
}


/** Keeps a read-only slice subscription: notifies only when the slice changes. */
export function selectUseSelector<T, S>(
  controller: Pick<
    ReturnType<typeof selectCreateController<T>>,
    'getSnapshot' | 'subscribe'
  >,
  selector: (s: SelectHeadlessState<T>) => S,
  onChange: (value: S) => void,
) {
  let last = selector(controller.getSnapshot());
  return controller.subscribe(() => {
    const next = selector(controller.getSnapshot());
    if (!Object.is(next, last)) {
      last = next;
      onChange(next);
    }
  });
}
