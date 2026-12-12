/** Platform helpers: worker filtering, budgets, matrices, RTL, headless, layers, mobile. */

export const selectFilterLabels = (
  labels: readonly string[],
  query: string,
): number[] => {
  const needle = query.toLowerCase();
  const hits: number[] = [];
  labels.forEach((label, i) => {
    if (label.toLowerCase().includes(needle)) hits.push(i);
  });
  return hits;
};

/** Minimal worker shape so tests and CSP-strict apps can inject their own. */
export interface SelectWorkerLike {
  postMessage(message: { query: string }): void;
  onmessage: ((event: { data: number[] }) => void) | null;
  onerror: ((event: unknown) => void) | null;
  terminate(): void;
}

/** Filters off the main thread; on a worker error it falls back to the main thread. */
export function selectWorkerFilter(
  labels: readonly string[],
  options: {
    filterWorker: boolean;
    create?: () => SelectWorkerLike;
    onWorkerError?: (error: unknown) => void;
  },
): (query: string) => Promise<{ hits: number[]; where: 'worker' | 'main' }> {
  const worker = options.filterWorker ? options.create?.() : undefined;
  return (query) =>
    new Promise((resolve) => {
      const main = () =>
        resolve({ hits: selectFilterLabels(labels, query), where: 'main' });
      if (!worker) return main();
      worker.onmessage = (event) =>
        resolve({ hits: event.data, where: 'worker' });
      worker.onerror = (error) => {
        options.onWorkerError?.(error);
        worker.terminate();
        main();
      };
      worker.postMessage({ query });
    });
}

export interface SelectModuleSize {
  name: string;
  gzip: number;
}

/** Sums the selected modules and reports which budgets they break. */
export function selectBundleReport(
  modules: readonly SelectModuleSize[],
  selected: readonly string[],
  budgets: Record<string, number>,
) {
  const chosen = modules.filter((m) => selected.includes(m.name));
  const total = chosen.reduce((sum, m) => sum + m.gzip, 0);
  const over = chosen
    .filter((m) => m.gzip > (budgets[m.name] ?? Infinity))
    .map((m) => m.name);
  return { total, over, ok: over.length === 0 };
}

export interface SelectMatrixCell {
  variant: string;
  state: string;
  props: Record<string, string | boolean>;
}

const stateProps: Record<string, Record<string, string | boolean>> = {
  rest: {},
  hover: { 'data-force': 'hover' },
  focus: { 'data-force': 'focus' },
  disabled: { disabled: true },
  'read-only': { readOnly: true },
  loading: { loading: true },
  error: { status: 'error' },
  warning: { status: 'warning' },
  success: { status: 'success' },
};

export const selectMatrixStates = Object.keys(stateProps);

/** Every variant against every state. */
export function selectStateMatrix(
  variants: readonly string[],
): SelectMatrixCell[] {
  return selectMatrixStates.flatMap((state) =>
    variants.map((variant) => ({
      variant,
      state,
      props: { variant, ...stateProps[state] },
    })),
  );
}

const directional = new Set(['chevron', 'arrow', 'back', 'forward']);

/** Mirrors layout sides and directional icons for RTL. */
export function selectMirror(dir: 'ltr' | 'rtl') {
  const rtl = dir === 'rtl';
  return {
    prefixSide: rtl ? 'right' : 'left',
    suffixSide: rtl ? 'left' : 'right',
    textAlign: rtl ? 'right' : 'left',
    flipIcon: (name: string) => rtl && directional.has(name),
  };
}

export interface SelectHeadless<T> {
  state: { isOpen: boolean; highlightedIndex: number; selected: T | undefined };
  actions: {
    open(): void;
    close(): void;
    select(index: number): void;
    move(by: number): void;
  };
  getTriggerProps(): Record<string, string | boolean>;
  getListboxProps(): Record<string, string>;
  getOptionProps(index: number): Record<string, string | boolean>;
}

/** State, actions and prop getters without rendering any DOM. */
export function selectCreateHeadless<T>(
  options: readonly T[],
  onChange: (value: T) => void = () => undefined,
  id = 'war-select',
): SelectHeadless<T> {
  const state = {
    isOpen: false,
    highlightedIndex: -1,
    selected: undefined as T | undefined,
  };
  const clamp = (i: number) => Math.max(0, Math.min(options.length - 1, i));
  return {
    state,
    actions: {
      open() {
        state.isOpen = true;
        state.highlightedIndex = clamp(Math.max(0, state.highlightedIndex));
      },
      close() {
        state.isOpen = false;
        state.highlightedIndex = -1;
      },
      select(index) {
        state.selected = options[index];
        onChange(options[index] as T);
        this.close();
      },
      move(by) {
        state.highlightedIndex = clamp(state.highlightedIndex + by);
      },
    },
    getTriggerProps: () => ({
      role: 'combobox',
      'aria-expanded': state.isOpen,
      'aria-controls': `${id}-list`,
      'aria-haspopup': 'listbox',
    }),
    getListboxProps: () => ({ role: 'listbox', id: `${id}-list` }),
    getOptionProps: (index) => ({
      role: 'option',
      id: `${id}-opt-${index}`,
      'aria-selected': state.selected === options[index],
      'data-highlighted': state.highlightedIndex === index,
    }),
  };
}

const utilityGroup = (cls: string): string => {
  const [variants, base] = cls.includes(':')
    ? [
        cls.slice(0, cls.lastIndexOf(':') + 1),
        cls.slice(cls.lastIndexOf(':') + 1),
      ]
    : ['', cls];
  const match = /^(-?[a-z]+?)(?:-(?:\d.*|\[.*|px|full|auto))?$/.exec(base);
  return `${variants}${match?.[1] ?? base}`;
};

/** Later utilities win over earlier ones in the same group (px-2 then px-6). */
export function selectMergeClasses(
  ...lists: (string | false | undefined)[]
): string {
  const merged = new Map<string, string>();
  for (const cls of lists.flatMap((list) =>
    list ? list.split(/\s+/).filter(Boolean) : [],
  )) {
    merged.delete(utilityGroup(cls));
    merged.set(utilityGroup(cls), cls);
  }
  return [...merged.values()].join(' ');
}

export const selectLayerOrder = [
  'war.base',
  'war.theme',
  'war.components',
] as const;

/** Wraps theme CSS in a cascade layer so unlayered app CSS always wins. */
export function selectLayerCss(
  css: string,
  layer: (typeof selectLayerOrder)[number],
): string {
  return `@layer ${selectLayerOrder.join(', ')};\n@layer ${layer} {\n${css}\n}`;
}

export type SelectPickerMode = 'popup' | 'sheet' | 'fullscreen';

/** Recomputes the mode after a rotation and keeps open state and the active option. */
export function selectReevaluate(
  state: { open: boolean; active: number; scrollTop: number },
  viewport: { width: number; height: number },
  enabled = true,
) {
  const mode: SelectPickerMode =
    viewport.width >= 768
      ? 'popup'
      : viewport.height < 480
        ? 'fullscreen'
        : 'sheet';
  const sheetHeight = Math.round(
    viewport.height * (mode === 'sheet' ? 0.6 : 1),
  );
  return { ...state, mode: enabled ? mode : 'popup', sheetHeight };
}

/** The accessibility tree a picker sheet exposes to VoiceOver and TalkBack. */
export function selectSheetAccessibility(input: {
  label: string;
  options: readonly string[];
  selected?: string;
  initialFocus: 'selected' | 'search' | 'title';
}) {
  const focus =
    input.initialFocus === 'selected' && input.selected !== undefined
      ? `option:${input.selected}`
      : input.initialFocus === 'search'
        ? 'search'
        : 'title';
  return {
    dialog: { role: 'dialog', 'aria-modal': true, 'aria-label': input.label },
    backgroundHidden: true,
    focus,
    options: input.options.map((label) => ({
      role: 'option',
      label,
      selected: label === input.selected,
    })),
    announce: (label: string) => `${label}, selected`,
  };
}
