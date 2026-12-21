import {
  createVirtualizer,
  type WarVirtualizer,
  type WarVirtualizerScrollElement,
} from './virtual-scroller-core.js';

export interface WarVirtualListboxOptions {
  options: readonly string[];
  optionHeight: number;
  overscan?: number;
  idPrefix?: string;
  getScrollElement: () => WarVirtualizerScrollElement | null;
}

export interface WarVirtualListboxOption {
  /** Index in the filtered list. */
  index: number;
  /** Index in the full list. */
  source: number;
  label: string;
  id: string;
  selected: boolean;
  active: boolean;
  ariaSetSize: number;
  ariaPosInSet: number;
}

export interface WarVirtualListbox {
  virtualizer: WarVirtualizer;
  filter(text: string): void;
  getFilteredCount(): number;
  setSelected(source: number | null): void;
  /** Opens: aligns the selected option to the centre. */
  open(): Promise<void>;
  setActive(index: number): Promise<void>;
  move(key: string): Promise<number>;
  /** The options to mount; the active one is always among them. */
  options(): WarVirtualListboxOption[];
  /** The id for aria-activedescendant. */
  activeDescendant(): string | null;
  destroy(): void;
}

/** What one listbox keeps between calls. */
interface ListboxState {
  options: WarVirtualListboxOptions;
  virtualizer: WarVirtualizer;
  prefix: string;
  filtered: number[];
  selected: number | null;
  active: number;
}

/** Builds the option for an index of the filtered list. */
function createListboxOption(
  state: ListboxState,
  index: number,
): WarVirtualListboxOption {
  const source = state.filtered[index] ?? 0;
  return {
    index,
    source,
    label: state.options.options[source] ?? '',
    id: `${state.prefix}-${source}`,
    selected: source === state.selected,
    active: index === state.active,
    ariaSetSize: state.filtered.length,
    ariaPosInSet: index + 1,
  };
}

/** Keeps the options that contain the text and scrolls back to the top. */
function applyListboxFilter(state: ListboxState, text: string): void {
  const needle = text.trim().toLowerCase();
  state.filtered = [];
  const { options } = state.options;
  for (let i = 0; i < options.length; i++)
    if (!needle || (options[i] ?? '').toLowerCase().includes(needle))
      state.filtered.push(i);
  state.active = 0;
  state.virtualizer.setOptions({ count: state.filtered.length });
  void state.virtualizer.scrollToOffset(0);
}

/** Makes an option active and scrolls it into view. */
async function setListboxActive(
  state: ListboxState,
  index: number,
): Promise<void> {
  state.active = Math.min(state.filtered.length - 1, Math.max(0, index));
  await state.virtualizer.scrollToIndex(state.active, { align: 'auto' });
}

/** Moves the active option by a key and returns its index. */
async function handleListboxMove(
  state: ListboxState,
  key: string,
): Promise<number> {
  const page = Math.max(
    1,
    Math.floor(
      state.virtualizer.getViewportSize() / state.options.optionHeight,
    ),
  );
  const deltas: Record<string, number> = {
    ArrowDown: 1,
    ArrowUp: -1,
    PageDown: page,
    PageUp: -page,
  };
  let next = state.active + (deltas[key] ?? 0);
  if (key === 'Home') next = 0;
  if (key === 'End') next = state.filtered.length - 1;
  await setListboxActive(state, next);
  return state.active;
}

/** The options to mount; the active one is always among them. */
function getListboxOptions(state: ListboxState): WarVirtualListboxOption[] {
  const indices = new Set(
    state.virtualizer.getVirtualItems().map((v) => v.index),
  );
  if (state.filtered.length) indices.add(state.active);
  return [...indices]
    .sort((a, b) => a - b)
    .map((index) => createListboxOption(state, index));
}

/** Virtualizes a select listbox and keeps the active option mounted. */
export function createWarVirtualListbox(
  opts: WarVirtualListboxOptions,
): WarVirtualListbox {
  const filtered = opts.options.map((_, i) => i);
  const state: ListboxState = {
    options: opts,
    prefix: opts.idPrefix ?? 'war-option',
    filtered,
    selected: null,
    active: 0,
    virtualizer: createVirtualizer({
      count: filtered.length,
      estimateSize: opts.optionHeight,
      overscan: opts.overscan ?? 3,
      getScrollElement: opts.getScrollElement,
    }),
  };
  return {
    virtualizer: state.virtualizer,
    filter: (text) => applyListboxFilter(state, text),
    getFilteredCount: () => state.filtered.length,
    setSelected(source) {
      state.selected = source;
    },
    async open() {
      const at =
        state.selected === null ? -1 : state.filtered.indexOf(state.selected);
      if (at < 0) return;
      state.active = at;
      await state.virtualizer.scrollToIndex(at, { align: 'center' });
    },
    setActive: (index) => setListboxActive(state, index),
    move: (key) => handleListboxMove(state, key),
    options: () => getListboxOptions(state),
    activeDescendant: () =>
      state.filtered.length
        ? createListboxOption(state, state.active).id
        : null,
    destroy: () => state.virtualizer.destroy(),
  };
}
