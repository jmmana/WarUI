/** Test tooling: mock sources, seeded data, recorders, a component driver and contract checks. */

export interface MockSourceContext {
  query: string;
  offset?: number;
  pageSize?: number;
  signal?: AbortSignal;
}

export interface MockPage<T> {
  items: T[];
  total: number;
  nextCursor: number | null;
}

/** A static array as a data source: `startsWith`, `contains` or a custom matcher. */
export function autoCompleteCreateMockSource<T = string>(
  data: readonly T[],
  options: {
    match?: 'startsWith' | 'contains' | ((item: T, query: string) => boolean);
    text?: (item: T) => string;
  } = {},
): (ctx: MockSourceContext) => Promise<T[]> {
  const text = options.text ?? ((i: T) => String(i));
  const match = options.match ?? 'contains';
  return (ctx) => {
    const q = ctx.query.trim().toLowerCase();
    const out = data.filter((item) =>
      typeof match === 'function'
        ? match(item, ctx.query)
        : q === '' ||
          (match === 'startsWith'
            ? text(item).toLowerCase().startsWith(q)
            : text(item).toLowerCase().includes(q)),
    );
    return Promise.resolve(out);
  };
}

/** Seeded PRNG (mulberry32): the same seed gives the same sequence. */
export function autoCompleteSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = [
  'Ada',
  'Bruno',
  'Carla',
  'Dmitri',
  'Elena',
  'Farid',
  'Greta',
  'Hugo',
  'Ines',
  'Jonas',
  'Keiko',
  'Luca',
];
const LAST = [
  'Alvarez',
  'Berg',
  'Chen',
  'Dubois',
  'Evans',
  'Fischer',
  'Garcia',
  'Haas',
  'Ito',
  'Jensen',
  'Khan',
  'Lopez',
];
const CITY = [
  'Lisbon',
  'Osaka',
  'Bergen',
  'Lagos',
  'Quito',
  'Hanoi',
  'Cork',
  'Split',
  'Turin',
  'Perth',
];
const PRODUCT = [
  'Lamp',
  'Chair',
  'Kettle',
  'Notebook',
  'Backpack',
  'Mug',
  'Clock',
  'Rug',
  'Shelf',
  'Fan',
];

/** Deterministic realistic options; `shape` picks people, places or products. */
export function autoCompleteGenerateOptions(config: {
  count: number;
  seed?: number;
  shape?: 'people' | 'places' | 'products';
}): { id: number; label: string }[] {
  const rnd = autoCompleteSeededRandom(config.seed ?? 1);
  const pick = <T>(list: readonly T[]): T =>
    list[Math.floor(rnd() * list.length)]!;
  return Array.from({ length: config.count }, (_, i) => ({
    id: i + 1,
    label:
      config.shape === 'places'
        ? `${pick(CITY)} ${i + 1}`
        : config.shape === 'products'
          ? `${pick(PRODUCT)} ${pick(['Mini', 'Pro', 'Max'])} ${i + 1}`
          : `${pick(FIRST)} ${pick(LAST)}`,
  }));
}

export interface AsyncMockOptions {
  latencyMs?: number;
  jitterMs?: number;
  /** 0..1 chance a call rejects. */
  failureRate?: number;
  pageSize?: number;
  seed?: number;
  /** Resolve calls in reverse order of arrival (simulates network races). */
  outOfOrder?: boolean;
  match?: 'startsWith' | 'contains';
}

/** Async source with latency, jitter, failures, paging and abort support. */
export function autoCompleteCreateAsyncMockSource(
  data: readonly string[],
  options: AsyncMockOptions = {},
): (ctx: MockSourceContext) => Promise<MockPage<string>> {
  const rnd = autoCompleteSeededRandom(options.seed ?? 7);
  const pending: { release: () => void }[] = [];
  return (ctx) =>
    new Promise((resolve, reject) => {
      const q = ctx.query.trim().toLowerCase();
      const all = data.filter(
        (s) =>
          q === '' ||
          (options.match === 'startsWith'
            ? s.toLowerCase().startsWith(q)
            : s.toLowerCase().includes(q)),
      );
      const offset = ctx.offset ?? 0;
      const size = ctx.pageSize ?? options.pageSize ?? all.length;
      const page: MockPage<string> = {
        items: all.slice(offset, offset + size),
        total: all.length,
        nextCursor: offset + size >= all.length ? null : offset + size,
      };
      const fail = rnd() < (options.failureRate ?? 0);
      const done = (): void =>
        fail ? reject(new Error('mock failure')) : resolve(page);
      const wait =
        (options.latencyMs ?? 0) + Math.floor(rnd() * (options.jitterMs ?? 0));
      const timer = setTimeout(() => {
        if (options.outOfOrder) pending.push({ release: done });
        else done();
        if (options.outOfOrder && pending.length >= 2) {
          while (pending.length > 0) pending.pop()!.release();
        }
      }, wait);
      ctx.signal?.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('aborted', 'AbortError'));
      });
    });
}

export interface RecordedCall {
  query: string;
  at: number;
  offset: number | undefined;
  aborted: boolean;
}

/** Wraps a source and logs every call (query, time, page, abort status). */
export function autoCompleteRecordSource<
  S extends (ctx: MockSourceContext) => unknown,
>(
  source: S,
  now: () => number = () => Date.now(),
): { source: S; calls: RecordedCall[] } {
  const calls: RecordedCall[] = [];
  const wrapped = ((ctx: MockSourceContext) => {
    const entry: RecordedCall = {
      query: ctx.query,
      at: now(),
      offset: ctx.offset,
      aborted: false,
    };
    calls.push(entry);
    ctx.signal?.addEventListener('abort', () => {
      entry.aborted = true;
    });
    return source(ctx);
  }) as S;
  return { source: wrapped, calls };
}

/** Records the `war-*` events of an element, in order. */
export function autoCompleteRecordEvents(
  el: EventTarget,
  names: readonly string[],
): { events: { name: string; detail: unknown }[]; stop: () => void } {
  const events: { name: string; detail: unknown }[] = [];
  const handlers = names.map((n) => {
    const h = (e: Event): void => {
      events.push({ name: n, detail: (e as CustomEvent).detail });
    };
    el.addEventListener(`war-${n}`, h);
    return [n, h] as const;
  });
  return {
    events,
    stop: () =>
      handlers.forEach(([n, h]) => el.removeEventListener(`war-${n}`, h)),
  };
}

/** Captures the text pushed into the polite live region. */
export function autoCompleteCaptureAnnouncements(
  root: ShadowRoot | HTMLElement,
): { texts: string[]; stop: () => void } {
  const texts: string[] = [];
  const region = root.querySelector('[role=status]');
  if (!region) return { texts, stop: () => undefined };
  const mo = new MutationObserver(() => {
    const t = region.textContent.trim();
    if (t && texts.at(-1) !== t) texts.push(t);
  });
  mo.observe(region, { childList: true, characterData: true, subtree: true });
  return { texts, stop: () => mo.disconnect() };
}

/** Semantics axe cannot fully verify: expanded/controls/activedescendant consistency. */
export function autoCompleteAssertContract(root: ShadowRoot): string[] {
  const problems: string[] = [];
  const input = root.querySelector('[role=combobox]');
  if (!input) return ['no combobox'];
  const list = root.getElementById(input.getAttribute('aria-controls') ?? '');
  if (!list) problems.push('aria-controls does not point to an element');
  const expanded = input.getAttribute('aria-expanded') === 'true';
  if (list && expanded === list.hasAttribute('hidden'))
    problems.push('aria-expanded does not match the listbox visibility');
  const active = input.getAttribute('aria-activedescendant');
  if (active && !root.getElementById(active))
    problems.push('aria-activedescendant points nowhere');
  if (active && !expanded)
    problems.push('aria-activedescendant set while closed');
  return problems;
}

export interface AutoCompleteDriverTarget extends HTMLElement {
  show(): void;
  hide(): void;
  clear(): void;
  readonly selectedValue: unknown;
  readonly inputValue: string;
  readonly updateComplete: Promise<boolean>;
}

/** High-level actions and state-based waits over one element. */
export function autoCompleteDriver(el: AutoCompleteDriverTarget) {
  const root = (): ShadowRoot => el.shadowRoot!;
  const input = (): HTMLInputElement =>
    root().querySelector<HTMLInputElement>('[part=input]')!;
  const options = (): HTMLElement[] => [
    ...root().querySelectorAll<HTMLElement>('[role=option]'),
  ];
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 4; i++) {
      await Promise.resolve();
      await el.updateComplete;
    }
  };
  const waitFor = async (
    check: () => boolean,
    label: string,
    tries = 200,
  ): Promise<void> => {
    for (let i = 0; i < tries; i++) {
      if (check()) return;
      await settle();
      await new Promise((r) => setTimeout(r, 5));
    }
    throw new Error(`timed out waiting for ${label}`);
  };
  const press = async (
    key: string,
    init: KeyboardEventInit = {},
  ): Promise<void> => {
    input().dispatchEvent(
      new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    );
    await settle();
  };
  return {
    async type(text: string) {
      input().value = text;
      input().dispatchEvent(new Event('input', { bubbles: true }));
      await settle();
    },
    async open() {
      el.show();
      await settle();
    },
    async selectOption(label: string) {
      const hit = options().find((o) => o.textContent.trim() === label);
      if (!hit) throw new Error(`no option ${label}`);
      hit.click();
      await settle();
    },
    async clear() {
      el.clear();
      await settle();
    },
    getValue: () => el.selectedValue,
    getInputText: () => el.inputValue,
    getOptions: () => options().map((o) => o.textContent.trim()),
    isOpen: () => input().getAttribute('aria-expanded') === 'true',
    getActiveOption: () => {
      const id = input().getAttribute('aria-activedescendant');
      return id
        ? (root().getElementById(id)?.textContent.trim() ?? null)
        : null;
    },
    waitForOptions: (n = 1) => waitFor(() => options().length >= n, 'options'),
    waitForOpen: () =>
      waitFor(() => input().getAttribute('aria-expanded') === 'true', 'open'),
    waitForIdle: () =>
      waitFor(() => input().getAttribute('aria-busy') !== 'true', 'idle'),
    waitForError: () =>
      waitFor(() => root().querySelector('[part~=error]') !== null, 'error'),
    pressKey: press,
    arrowDown: () => press('ArrowDown'),
    arrowUp: () => press('ArrowUp'),
    home: () => press('Home'),
    end: () => press('End'),
    escape: () => press('Escape'),
    enter: () => press('Enter'),
    tab: () => press('Tab'),
    async tap(label: string) {
      const hit = options().find((o) => o.textContent.trim() === label);
      if (!hit) throw new Error(`no option ${label}`);
      hit.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          pointerType: 'touch',
        }),
      );
      hit.click();
      await settle();
    },
  };
}

/** A reusable suite for a custom data source: result shape, abort handling, ordering. */
export async function autoCompleteRunSourceContract(
  source: (ctx: MockSourceContext) => unknown,
): Promise<string[]> {
  const problems: string[] = [];
  const first = await source({ query: 'a' });
  const items = Array.isArray(first)
    ? first
    : (first as { items?: unknown[] } | null)?.items;
  if (!Array.isArray(items))
    problems.push('result must be an array or { items }');
  const second = await source({ query: 'a' });
  const items2 = Array.isArray(second)
    ? second
    : (second as { items?: unknown[] })?.items;
  if (JSON.stringify(items) !== JSON.stringify(items2))
    problems.push('same query must give the same order');
  const controller = new AbortController();
  const pending = Promise.resolve(
    source({ query: 'zzz', signal: controller.signal }),
  );
  controller.abort();
  try {
    await pending;
  } catch (e) {
    if (!(e instanceof Error) || (e.name !== 'AbortError' && e.message === ''))
      problems.push('abort must reject with an AbortError');
  }
  return problems;
}

/** Hover and tap-outside helpers for pointer tests. */
export function autoCompleteDriverPointer(el: AutoCompleteDriverTarget) {
  const options = (): HTMLElement[] => [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]'),
  ];
  return {
    hoverOption(label: string): void {
      const hit = options().find((o) => o.textContent.trim() === label);
      if (!hit) throw new Error(`no option ${label}`);
      hit.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          pointerType: 'mouse',
        }),
      );
      hit.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    },
    tapOutside(): void {
      el.ownerDocument.body.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          pointerType: 'touch',
        }),
      );
    },
  };
}
