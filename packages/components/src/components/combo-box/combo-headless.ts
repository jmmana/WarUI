/** Framework-neutral core: state, actions and ARIA prop getters, no DOM and no styling. */
export interface HeadlessOption<T = unknown> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface HeadlessState<T = unknown> {
  open: boolean;
  query: string;
  highlighted: number;
  selected: T[];
  visible: HeadlessOption<T>[];
}

export interface HeadlessConfig<T = unknown> {
  options: readonly HeadlessOption<T>[];
  multiple?: boolean;
  id?: string;
  onChange?: (value: T[]) => void;
  onStateChange?: (state: HeadlessState<T>) => void;
}

type Handler<E> = ((event: E) => void) | undefined;

export interface InputProps {
  id: string;
  role: 'combobox';
  'aria-expanded': boolean;
  'aria-controls': string;
  'aria-autocomplete': 'list';
  'aria-activedescendant': string | undefined;
  value: string;
  onInput: (event: { target: { value: string } }) => void;
  onKeyDown: (event: KeyEventLike) => void;
}

export interface KeyEventLike {
  key: string;
  preventDefault(): void;
}

/** Merges a user handler with the core's handler. The user's runs first and can opt out. */
function merge<E extends { defaultPrevented?: boolean }>(
  mine: (event: E) => void,
  theirs: Handler<E>,
): (event: E) => void {
  return (event) => {
    theirs?.(event);
    if (!event.defaultPrevented) mine(event);
  };
}

/** Creates the framework-free combo box core: state, actions and prop getters. */
export function createWarComboBox<T = unknown>(config: HeadlessConfig<T>) {
  const id = config.id ?? 'war-combo';
  const store = { options: [...config.options] };
  const state: HeadlessState<T> = {
    open: false,
    query: '',
    highlighted: -1,
    selected: [],
    visible: store.options,
  };
  const actions = createHeadlessActions(config, state, store);
  const key = createHeadlessKeyHandler(state, actions);
  return {
    get state(): HeadlessState<T> {
      return { ...state };
    },
    actions,
    ...createHeadlessProps(id, config, state, actions, key),
  };
}

type HeadlessActions<T> = ReturnType<typeof createHeadlessActions<T>>;

/** Narrows the visible options to those matching the query. */
function applyHeadlessFilter<T>(
  state: HeadlessState<T>,
  store: { options: HeadlessOption<T>[] },
): void {
  const q = state.query.trim().toLowerCase();
  state.visible = q
    ? store.options.filter((o) => o.label.toLowerCase().includes(q))
    : store.options;
  state.highlighted = Math.min(state.highlighted, state.visible.length - 1);
}

/** Selects or toggles an option and reports the new selection. */
function applyHeadlessSelection<T>(
  config: HeadlessConfig<T>,
  state: HeadlessState<T>,
  option: HeadlessOption<T>,
  refilter: () => void,
): void {
  if (config.multiple) {
    const at = state.selected.indexOf(option.value);
    if (at >= 0) state.selected.splice(at, 1);
    else state.selected.push(option.value);
  } else {
    state.selected = [option.value];
    state.query = option.label;
    state.open = false;
    refilter();
  }
  config.onChange?.([...state.selected]);
}

/** Builds the getter for the combobox input props. */
function createHeadlessInputProps<T>(
  id: string,
  state: HeadlessState<T>,
  actions: HeadlessActions<T>,
  key: (event: KeyEventLike) => void,
) {
  return (user: { onKeyDown?: Handler<KeyEventLike> } = {}): InputProps => ({
    id: `${id}-input`,
    role: 'combobox',
    'aria-expanded': state.open,
    'aria-controls': `${id}-list`,
    'aria-autocomplete': 'list',
    'aria-activedescendant':
      state.open && state.highlighted >= 0
        ? `${id}-opt-${state.highlighted}`
        : undefined,
    value: state.query,
    onInput: (e) => actions.setQuery(e.target.value),
    onKeyDown: merge(
      key,
      user.onKeyDown as Handler<KeyEventLike & { defaultPrevented?: boolean }>,
    ),
  });
}

/** Builds the state-changing actions over the shared headless state. */
function createHeadlessActions<T>(
  config: HeadlessConfig<T>,
  state: HeadlessState<T>,
  store: { options: HeadlessOption<T>[] },
) {
  const emit = () => config.onStateChange?.({ ...state });
  const refilter = () => applyHeadlessFilter(state, store);
  return {
    open() {
      state.open = true;
      emit();
    },
    close() {
      state.open = false;
      state.highlighted = -1;
      emit();
    },
    setQuery(text: string) {
      state.query = text;
      state.open = true;
      refilter();
      state.highlighted = state.visible.length ? 0 : -1;
      emit();
    },
    highlight(index: number) {
      const n = state.visible.length;
      if (!n) return;
      state.highlighted = ((index % n) + n) % n;
      emit();
    },
    select(index: number) {
      const option = state.visible[index];
      if (!option || option.disabled) return;
      applyHeadlessSelection(config, state, option, refilter);
      emit();
    },
    clear() {
      state.selected = [];
      state.query = '';
      refilter();
      config.onChange?.([]);
      emit();
    },
    setOptions(next: readonly HeadlessOption<T>[]) {
      store.options = [...next];
      refilter();
      emit();
    },
  };
}

/** Builds the keyboard handler: arrows move, Enter selects, Escape closes. */
function createHeadlessKeyHandler<T>(
  state: HeadlessState<T>,
  actions: HeadlessActions<T>,
) {
  const key = (event: KeyEventLike) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!state.open) actions.open();
      actions.highlight(state.highlighted + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      actions.highlight(state.highlighted - 1);
    } else if (event.key === 'Enter' && state.open && state.highlighted >= 0) {
      event.preventDefault();
      actions.select(state.highlighted);
    } else if (event.key === 'Escape') actions.close();
  };
  return key;
}

/** Builds the prop getters that frameworks spread onto their elements. */
function createHeadlessProps<T>(
  id: string,
  config: HeadlessConfig<T>,
  state: HeadlessState<T>,
  actions: HeadlessActions<T>,
  key: (event: KeyEventLike) => void,
) {
  const optionId = (index: number) => `${id}-opt-${index}`;
  return {
    getLabelProps: () => ({ id: `${id}-label`, htmlFor: `${id}-input` }),
    getInputProps: createHeadlessInputProps(id, state, actions, key),
    getListboxProps: () => ({
      id: `${id}-list`,
      role: 'listbox' as const,
      'aria-labelledby': `${id}-label`,
      'aria-multiselectable': config.multiple === true,
      hidden: !state.open,
    }),
    getOptionProps: (index: number) => {
      const option = state.visible[index];
      return {
        id: optionId(index),
        role: 'option' as const,
        'aria-selected': option ? state.selected.includes(option.value) : false,
        'aria-disabled': option?.disabled === true,
        'data-highlighted': index === state.highlighted,
        onClick: () => actions.select(index),
        onMouseEnter: () => actions.highlight(index),
      };
    },
    getToggleProps: () => ({
      type: 'button' as const,
      tabIndex: -1,
      'aria-label': state.open ? 'Hide options' : 'Show options',
      'aria-expanded': state.open,
      onClick: () => (state.open ? actions.close() : actions.open()),
    }),
    getClearProps: () => ({
      type: 'button' as const,
      'aria-label': 'Clear',
      onClick: () => actions.clear(),
    }),
  };
}

export type WarComboBoxCore<T = unknown> = ReturnType<
  typeof createWarComboBox<T>
>;
