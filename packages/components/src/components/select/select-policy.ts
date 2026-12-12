/** Pure policy helpers behind the baseline WarSelect behaviours. */

export type SelectModeWarning =
  'controlled-to-uncontrolled' | 'uncontrolled-to-controlled';

/** Describes a controlled/uncontrolled switch, or `undefined` when none happened. */
export function selectModeSwitchWarning(
  previous: unknown,
  next: unknown,
): SelectModeWarning | undefined {
  if (previous === undefined && next !== undefined)
    return 'uncontrolled-to-controlled';
  if (previous !== undefined && next === undefined)
    return 'controlled-to-uncontrolled';
  return undefined;
}

/** Inclusion/exclusion selection that never lists every item. */
export interface SelectBulk {
  mode: 'include' | 'exclude';
  ids: Set<string>;
}

export const selectBulkNone = (): SelectBulk => ({
  mode: 'include',
  ids: new Set(),
});
export const selectBulkAll = (): SelectBulk => ({
  mode: 'exclude',
  ids: new Set(),
});

export function selectBulkToggle(state: SelectBulk, id: string): SelectBulk {
  const ids = new Set(state.ids);
  if (!ids.delete(id)) ids.add(id);
  return { mode: state.mode, ids };
}

export const selectBulkHas = (state: SelectBulk, id: string): boolean =>
  state.ids.has(id) === (state.mode === 'include');

export const selectBulkCount = (state: SelectBulk, total: number): number =>
  state.mode === 'include' ? state.ids.size : total - state.ids.size;

/** Groups selected labels by group: caption keeps them, collapsed shows counts. */
export function selectGroupTags(
  items: readonly { label: string; group: string }[],
  mode: 'none' | 'caption' | 'collapsed',
): string[] {
  if (mode === 'none') return items.map((item) => item.label);
  const groups = new Map<string, string[]>();
  for (const item of items)
    groups.set(item.group, [...(groups.get(item.group) ?? []), item.label]);
  return [...groups].map(([group, labels]) =>
    mode === 'collapsed'
      ? `${group}: ${labels.length}`
      : `${group}: ${labels.join(', ')}`,
  );
}

/** Builds the value index in chunks so the first rows are ready early. */
export function selectLazyIndex<T>(
  items: readonly T[],
  key: (item: T) => string,
  chunk = 1000,
) {
  const index = new Map<string, number>();
  let built = 0;
  const step = () => {
    const end = Math.min(items.length, built + chunk);
    for (; built < end; built += 1) index.set(key(items[built] as T), built);
    return built >= items.length;
  };
  return {
    step,
    index,
    get built() {
      return built;
    },
    find(value: string) {
      while (!index.has(value) && !step());
      return index.get(value);
    },
  };
}

/** Precomputed lowercase search keys, then a plain scan. */
export function selectSearchKeys(labels: readonly string[]): string[] {
  return labels.map((label) =>
    label.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(),
  );
}

export function selectFilterKeys(
  keys: readonly string[],
  query: string,
): number[] {
  const needle = selectSearchKeys([query])[0] ?? '';
  const hits: number[] = [];
  keys.forEach((key, i) => {
    if (key.includes(needle)) hits.push(i);
  });
  return hits;
}

export interface SelectGroupNode<T> {
  group: string;
  children: SelectGroupNode<T>[];
  items: T[];
}

/** Builds nested groups from several accessors. */
export function selectNestGroups<T>(
  items: readonly T[],
  accessors: readonly ((item: T) => string)[],
): SelectGroupNode<T>[] {
  const roots: SelectGroupNode<T>[] = [];
  for (const item of items) {
    let level = roots;
    let node: SelectGroupNode<T> | undefined;
    for (const accessor of accessors) {
      const name = accessor(item);
      node = level.find((entry) => entry.group === name);
      if (!node) {
        node = { group: name, children: [], items: [] };
        level.push(node);
      }
      level = node.children;
    }
    node?.items.push(item);
  }
  return roots;
}

export interface SelectCreateOutcome {
  status: 'created' | 'failed';
  pending: string[];
  selected: string[];
  error?: string;
  retry: () => Promise<SelectCreateOutcome>;
}

/** Runs an async creation; a failure removes the pending token and offers a retry. */
export async function selectCreateWithRollback(
  text: string,
  create: (text: string) => Promise<string>,
  mode: 'optimistic' | 'pessimistic',
  onChange: (state: { pending: string[]; selected: string[] }) => void = () =>
    undefined,
): Promise<SelectCreateOutcome> {
  const state = {
    pending: [text],
    selected: mode === 'optimistic' ? [text] : ([] as string[]),
  };
  onChange({ pending: [...state.pending], selected: [...state.selected] });
  const retry = () => selectCreateWithRollback(text, create, mode, onChange);
  try {
    const value = await create(text);
    const done = { pending: [], selected: [value] };
    onChange(done);
    return { status: 'created', ...done, retry };
  } catch (error) {
    const failed = { pending: [], selected: [] };
    onChange(failed);
    return {
      status: 'failed',
      ...failed,
      error: (error as Error).message,
      retry,
    };
  }
}

export type SelectCommitOn = 'enter' | 'blur' | 'keystroke';

export const selectShouldCommit = (
  policy: SelectCommitOn,
  event: 'enter' | 'blur' | 'keystroke',
): boolean => policy === event || (event === 'enter' && policy === 'keystroke');

/** Returns the typed text plus the selected completion tail. */
export function selectInlineCompletion(
  query: string,
  labels: readonly string[],
): { text: string; selectionStart: number; selectionEnd: number } | undefined {
  if (!query) return undefined;
  const hit = labels.find((label) =>
    label.toLowerCase().startsWith(query.toLowerCase()),
  );
  if (!hit || hit.length === query.length) return undefined;
  return {
    text: query + hit.slice(query.length),
    selectionStart: query.length,
    selectionEnd: hit.length,
  };
}

export type SelectCreationEvent =
  'created' | 'duplicate' | 'invalid' | 'pending' | 'failed';

const defaultAnnouncements: Record<SelectCreationEvent, string> = {
  created: '{value} added',
  duplicate: '{value} is already selected',
  invalid: '{value} is not allowed',
  pending: 'Adding {value}',
  failed: 'Could not add {value}',
};

export function selectCreationAnnouncement(
  event: SelectCreationEvent,
  value: string,
  messages: Partial<Record<SelectCreationEvent, string>> = {},
): string {
  return (messages[event] ?? defaultAnnouncements[event]).replace(
    '{value}',
    value,
  );
}

/** True when a key press may commit a token; IME composition never does. */
export const selectCanCommitToken = (event: {
  key: string;
  isComposing?: boolean;
  keyCode?: number;
}): boolean =>
  !event.isComposing && event.keyCode !== 229 && event.key === 'Enter';

/** Splits typed text on separators without cutting an IME composition. */
export function selectSplitTokens(
  text: string,
  separators: readonly string[],
  composing = false,
) {
  if (composing) return { tokens: [], rest: text };
  const pattern = new RegExp(
    `[${separators.map((s) => s.replace(/[\\\]^-]/g, '\\$&')).join('')}]`,
    'u',
  );
  const parts = text.split(pattern);
  return {
    tokens: parts.slice(0, -1).filter(Boolean),
    rest: parts.at(-1) ?? '',
  };
}

const escapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Text by default; HTML only with an explicit opt-in and a sanitizer. */
export function selectRenderLabel(
  label: string,
  options: { html?: boolean; sanitize?: (html: string) => string } = {},
): { kind: 'text' | 'html'; value: string } {
  if (options.html && options.sanitize)
    return { kind: 'html', value: options.sanitize(label) };
  return {
    kind: 'text',
    value: label.replace(/[&<>"']/g, (c) => escapes[c] as string),
  };
}

/** Rows to render for a virtual list, with stable keys. */
export function selectVirtualRows(input: {
  count: number;
  rowHeight: number;
  scrollTop: number;
  viewport: number;
  overscan?: number;
}) {
  const over = input.overscan ?? 3;
  const first = Math.max(
    0,
    Math.floor(input.scrollTop / input.rowHeight) - over,
  );
  const last = Math.min(
    input.count - 1,
    Math.ceil((input.scrollTop + input.viewport) / input.rowHeight) + over,
  );
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => ({
    key: `row-${first + i}`,
    index: first + i,
    top: (first + i) * input.rowHeight,
  }));
}

/** Memoises a render function by option key. */
export function selectMemoRender<T>(render: (key: string) => T) {
  const cache = new Map<string, T>();
  const memo = (key: string) => {
    if (!cache.has(key)) cache.set(key, render(key));
    return cache.get(key) as T;
  };
  return Object.assign(memo, { size: () => cache.size });
}

/** Reports which framework outputs differ from the first. */
export function selectSlotParity(outputs: Record<string, string>): {
  identical: boolean;
  differing: string[];
} {
  const entries = Object.entries(outputs);
  const reference = entries[0]?.[1];
  const differing = entries
    .filter(([, html]) => html !== reference)
    .map(([name]) => name);
  return { identical: differing.length === 0, differing };
}

export type SelectPortalTarget = string;

export function selectPortalTarget(
  appendTo: SelectPortalTarget,
  doc: Pick<Document, 'querySelector' | 'body'>,
): { kind: 'inline' } | { kind: 'element'; element: Element } {
  if (appendTo === 'inline') return { kind: 'inline' };
  if (appendTo === 'body') return { kind: 'element', element: doc.body };
  const found = doc.querySelector(appendTo);
  return found
    ? { kind: 'element', element: found }
    : { kind: 'element', element: doc.body };
}

export interface SelectRect {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/** Intersection of the viewport and a custom boundary. */
export function selectCollisionArea(
  viewport: SelectRect,
  boundary?: SelectRect,
): SelectRect {
  if (!boundary) return viewport;
  return {
    top: Math.max(viewport.top, boundary.top),
    left: Math.max(viewport.left, boundary.left),
    bottom: Math.min(viewport.bottom, boundary.bottom),
    right: Math.min(viewport.right, boundary.right),
  };
}

/** Coordinates for `absolute` (relative to the offset parent) or `fixed` (viewport). */
export function selectPositionCoordinates(
  strategy: 'absolute' | 'fixed',
  anchor: SelectRect,
  offsetParent: {
    top: number;
    left: number;
    scrollTop?: number;
    scrollLeft?: number;
  },
) {
  if (strategy === 'fixed')
    return { position: strategy, top: anchor.bottom, left: anchor.left };
  return {
    position: strategy,
    top: anchor.bottom - offsetParent.top + (offsetParent.scrollTop ?? 0),
    left: anchor.left - offsetParent.left + (offsetParent.scrollLeft ?? 0),
  };
}

export const selectInlineListbox = (mode: 'popup' | 'inline') => ({
  open: mode === 'inline',
  popup: mode === 'popup',
  positioned: mode === 'popup',
});

/** Shared stack: dismissals reach only the topmost layer. */
export function selectOverlayStack() {
  const layers: { id: string; close: () => void }[] = [];
  return {
    push(id: string, close: () => void) {
      layers.push({ id, close });
      return layers.length;
    },
    dismiss() {
      const top = layers.pop();
      top?.close();
      return top?.id;
    },
    outsideClick(insideOf: string) {
      const top = layers.at(-1);
      if (!top || top.id === insideOf) return undefined;
      return this.dismiss();
    },
    get depth() {
      return layers.length;
    },
    get top() {
      return layers.at(-1)?.id;
    },
  };
}

/** Folds rapid open/close requests into the latest one; emits only real changes. */
export function selectToggleReconciler(initial = false) {
  let current = initial;
  let target = initial;
  const events: string[] = [];
  return {
    request(open: boolean) {
      target = open;
    },
    settle() {
      if (target !== current) {
        current = target;
        events.push(current ? 'open' : 'close');
      }
      return current;
    },
    events,
  };
}

/** Distinguishes a tap from a scroll by finger travel. */
export function selectTouchIntent(
  start: { x: number; y: number },
  end: { x: number; y: number },
  threshold = 10,
): 'tap' | 'scroll' {
  return Math.hypot(end.x - start.x, end.y - start.y) > threshold
    ? 'scroll'
    : 'tap';
}

export const selectNeedsNextPage = (
  active: number,
  loaded: number,
  margin = 1,
  done = false,
) => !done && active >= loaded - 1 - margin;

/** Keeps the active value while new options are appended. */
export function selectKeepActive(
  before: readonly string[],
  active: number,
  after: readonly string[],
) {
  const value = before[active];
  const at = value === undefined ? -1 : after.indexOf(value);
  return at < 0 ? 0 : at;
}

export function selectShortcutReference(
  defaults: Record<string, string>,
  custom: Record<string, string> = {},
): { keys: string; action: string }[] {
  return Object.entries({ ...defaults, ...custom }).map(([keys, action]) => ({
    keys,
    action,
  }));
}
