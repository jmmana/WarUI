/** The headless autocomplete and its ready-made recent plugin. */
import type { AutoCompletePlugin, AutoCompleteHeadlessState, AutoCompleteAction } from './autocomplete-extend.js';

/** Reference plugin: remembers recent selections in memory (never sends data anywhere). */
export function createRecentPlugin(max = 5): AutoCompletePlugin & {
  recent: () => readonly unknown[];
} {
  let items: unknown[] = [];
  return {
    name: 'recent-selections',
    selectionMiddleware: (value) => {
      items = [value, ...items.filter((v) => v !== value)].slice(0, max);
      return value;
    },
    recent: () => items,
  };
}

/** Pure transition function; `stateReducer` may adjust the proposed state. */
export function applyAutocompleteAction(
  state: AutoCompleteHeadlessState,
  action: AutoCompleteAction,
  stateReducer?: (
    proposed: AutoCompleteHeadlessState,
    action: AutoCompleteAction,
    previous: AutoCompleteHeadlessState,
  ) => AutoCompleteHeadlessState,
): AutoCompleteHeadlessState {
  let next: AutoCompleteHeadlessState;
  switch (action.type) {
    case 'open':
      next = { ...state, open: true };
      break;
    case 'close':
      next = { ...state, open: false, highlightedIndex: -1 };
      break;
    case 'input':
      next = {
        ...state,
        inputValue: action.text,
        open: true,
        highlightedIndex: -1,
      };
      break;
    case 'highlight':
      next = { ...state, highlightedIndex: action.index };
      break;
    case 'select':
      next = {
        ...state,
        selected: action.value,
        inputValue: action.label,
        open: false,
        highlightedIndex: -1,
      };
      break;
  }
  return stateReducer ? stateReducer(next, action, state) : next;
}

/** Builds the combobox input attributes for the headless state. */
function getHeadlessInputProps(id: string, state: AutoCompleteHeadlessState) {
  return {
    role: 'combobox',
    'aria-expanded': String(state.open),
    'aria-controls': `${id}-list`,
    'aria-autocomplete': 'list',
    ...(state.highlightedIndex >= 0
      ? { 'aria-activedescendant': `${id}-opt-${state.highlightedIndex}` }
      : {}),
    value: state.inputValue,
  };
}

/** Vanilla headless core: state plus prop getters for your own markup. */
export function createAutoCompleteHeadless(options: {
  items: readonly { value: unknown; label: string }[];
  id?: string;
  stateReducer?: Parameters<typeof applyAutocompleteAction>[2];
  onChange?: (state: AutoCompleteHeadlessState) => void;
}) {
  const id = options.id ?? 'ac';
  let state: AutoCompleteHeadlessState = {
    open: false,
    inputValue: '',
    highlightedIndex: -1,
    selected: null,
  };
  const dispatch = (a: AutoCompleteAction): void => {
    state = applyAutocompleteAction(state, a, options.stateReducer);
    options.onChange?.(state);
  };
  return {
    get state() {
      return state;
    },
    dispatch,
    getInputProps: () => getHeadlessInputProps(id, state),
    getListboxProps: () => ({
      role: 'listbox',
      id: `${id}-list`,
      hidden: !state.open,
    }),
    getOptionProps: (index: number) => ({
      role: 'option',
      id: `${id}-opt-${index}`,
      'aria-selected': String(options.items[index]?.value === state.selected),
    }),
    getToggleProps: () => ({
      type: 'button',
      'aria-expanded': String(state.open),
      tabIndex: -1,
    }),
    getClearProps: () => ({ type: 'button', 'aria-label': 'Clear' }),
    select: (index: number) => {
      const it = options.items[index];
      if (it) dispatch({ type: 'select', value: it.value, label: it.label });
    },
  };
}
