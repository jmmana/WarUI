import { type WarVirtualizerScrollElement, type WarVirtualizer, createVirtualizer } from './virtual-scroller-core.js';

// ---------------------------------------------------------- F17: listbox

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

/** The state that one listbox keeps between calls. */
interface ListboxState {
  opts: WarVirtualListboxOptions;
  filtered: number[];
  selected: number | null;
  active: number;
  virtualizer: WarVirtualizer;
}

/** Describes the option at a filtered position. */
function createListboxOption(
  state: ListboxState,
  index: number,
): WarVirtualListboxOption {
  const { opts, filtered } = state;
  const source = filtered[index] ?? 0;
  return {
    index,
    source,
    label: opts.options[source] ?? '',
    id: `${opts.idPrefix ?? 'war-option'}-${source}`,
    selected: source === state.selected,
    active: index === state.active,
    ariaSetSize: filtered.length,
    ariaPosInSet: index + 1,
  };
}

/** Keeps the options that contain the text and resets the list. */
function filterListbox(state: ListboxState, text: string): void {
  const { opts, virtualizer } = state;
  const needle = text.trim().toLowerCase();
  state.filtered = [];
  for (let i = 0; i < opts.options.length; i++)
    if (!needle || (opts.options[i] ?? '').toLowerCase().includes(needle))
      state.filtered.push(i);
  state.active = 0;
  virtualizer.setOptions({ count: state.filtered.length });
  void virtualizer.scrollToOffset(0);
}

/** Makes an option active, clamped to the list, and scrolls it into view. */
async function activateListboxOption(
  state: ListboxState,
  index: number,
): Promise<void> {
  state.active = Math.min(state.filtered.length - 1, Math.max(0, index));
  await state.virtualizer.scrollToIndex(state.active, { align: 'auto' });
}

/** Moves the active option with a key and returns the new active index. */
async function moveListboxActive(
  state: ListboxState,
  key: string,
): Promise<number> {
  const page = Math.max(
    1,
    Math.floor(
      state.virtualizer.getViewportSize() / state.opts.optionHeight,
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
  await activateListboxOption(state, next);
  return state.active;
}

/** Virtualizes a select listbox and keeps the active option mounted. */
export function createWarVirtualListbox(
  opts: WarVirtualListboxOptions,
): WarVirtualListbox {
  const filtered: number[] = opts.options.map((_, i) => i);
  const virtualizer = createVirtualizer({
    count: filtered.length,
    estimateSize: opts.optionHeight,
    overscan: opts.overscan ?? 3,
    getScrollElement: opts.getScrollElement,
  });
  const state: ListboxState = {
    opts,
    filtered,
    selected: null,
    active: 0,
    virtualizer,
  };
  return {
    virtualizer,
    filter: (text) => filterListbox(state, text),
    getFilteredCount: () => state.filtered.length,
    setSelected(source) {
      state.selected = source;
    },
    async open() {
      const at =
        state.selected === null ? -1 : state.filtered.indexOf(state.selected);
      if (at < 0) return;
      state.active = at;
      await virtualizer.scrollToIndex(at, { align: 'center' });
    },
    setActive: (index) => activateListboxOption(state, index),
    move: (key) => moveListboxActive(state, key),
    options() {
      const indices = new Set(
        virtualizer.getVirtualItems().map((v) => v.index),
      );
      if (state.filtered.length) indices.add(state.active);
      return [...indices]
        .sort((a, b) => a - b)
        .map((index) => createListboxOption(state, index));
    },
    activeDescendant: () =>
      state.filtered.length ? createListboxOption(state, state.active).id : null,
    destroy: () => virtualizer.destroy(),
  };
}
