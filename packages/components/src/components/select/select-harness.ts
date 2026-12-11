/** Test harness: testids, page object, schedulers, fixtures, audits. DOM-only. */

export const selectTestIdParts = [
  'root',
  'trigger',
  'value',
  'clear',
  'panel',
  'listbox',
  'option',
  'group-header',
  'chip',
  'chip-remove',
  'overflow',
] as const;
export type SelectTestIdPart = (typeof selectTestIdParts)[number];

export const selectTestId = (
  part: SelectTestIdPart,
  prefix = '',
  enabled = true,
): string | undefined =>
  enabled ? (prefix ? `${prefix}-${part}` : `war-select-${part}`) : undefined;

export const selectOptionTestId = (
  value: unknown,
  prefix = '',
  derive?: (value: unknown) => string,
): string =>
  `${prefix ? `${prefix}-` : 'war-select-'}option-${(derive ? derive(value) : String(value)).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

export interface SelectTestConfig {
  testMode: boolean;
  animations: boolean;
  synchronous: boolean;
}
export const selectTestConfig = (testMode: boolean): SelectTestConfig => ({
  testMode,
  animations: !testMode,
  synchronous: testMode,
});

/** Virtual clock for timer-driven behaviour, injectable instead of patching globals. */
export function selectCreateScheduler() {
  let time = 0;
  let next = 1;
  const tasks = new Map<number, { at: number; run: () => void }>();
  return {
    now: () => time,
    setTimeout(run: () => void, ms: number) {
      tasks.set(next, { at: time + ms, run });
      return next++;
    },
    clearTimeout(id: number) {
      tasks.delete(id);
    },
    advance(ms: number) {
      const end = time + ms;
      for (;;) {
        const due = [...tasks]
          .filter(([, t]) => t.at <= end)
          .sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        time = due[1].at;
        tasks.delete(due[0]);
        due[1].run();
      }
      time = end;
    },
    pending: () => tasks.size,
  };
}

export type SelectScheduler = ReturnType<typeof selectCreateScheduler>;

/** Debounce driven by an injected scheduler. */
export function selectDebounced<A>(
  scheduler: SelectScheduler,
  ms: number,
  fn: (arg: A) => void,
) {
  let id: number | undefined;
  return (arg: A) => {
    if (id !== undefined) scheduler.clearTimeout(id);
    id = scheduler.setTimeout(() => fn(arg), ms);
  };
}

/** Seeded, order-independent id counter. */
export const selectSeededIds = (seed: number) => {
  let n = seed;
  return () => `war-select-${(n += 1)}`;
};

/** mulberry32 */
export const selectRandom = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export function selectFixtures(
  seed: number,
  count: number,
  options: { groups?: number; disabledRatio?: number } = {},
) {
  const rnd = selectRandom(seed);
  const words = [
    'Alpha',
    'Bravo',
    'Ñandú',
    '東京',
    'Zażółć',
    'Straße',
    'Évora',
    'a very long label that keeps going',
  ];
  return Array.from({ length: count }, (_, i) => ({
    value: `v${i}`,
    label: `${words[Math.floor(rnd() * words.length)]} ${i}`,
    disabled: rnd() < (options.disabledRatio ?? 0),
    group: options.groups ? `Group ${(i % options.groups) + 1}` : undefined,
  }));
}

export interface SelectDriver {
  trigger: () => HTMLElement | null;
  listbox: () => HTMLElement | null;
  options: () => HTMLElement[];
  chips: () => HTMLElement[];
}

/** DOM-only driver; the listbox is found through aria-controls, inline or portaled. */
export function selectDomDriver(
  root: ParentNode,
  doc: Document = document,
): SelectDriver {
  const trigger = () => root.querySelector<HTMLElement>('[role="combobox"]');
  const listbox = () => {
    const id = trigger()?.getAttribute('aria-controls');
    return id ? doc.getElementById(id) : null;
  };
  return {
    trigger,
    listbox,
    options: () => [
      ...(listbox()?.querySelectorAll<HTMLElement>('[role="option"]') ?? []),
    ],
    chips: () => [
      ...root.querySelectorAll<HTMLElement>('[data-testid$="chip"]'),
    ],
  };
}

export class SelectPageObject {
  constructor(readonly driver: SelectDriver) {}
  get isOpen() {
    return this.driver.trigger()?.getAttribute('aria-expanded') === 'true';
  }
  open() {
    if (!this.isOpen) this.driver.trigger()?.click();
    return this;
  }
  close() {
    if (this.isOpen) this.driver.trigger()?.click();
    return this;
  }
  labels() {
    return this.driver.options().map((o) => o.textContent.trim());
  }
  selectByLabel(label: string) {
    this.open();
    this.driver
      .options()
      .find((o) => o.textContent.trim() === label)
      ?.click();
    return this;
  }
  selectByValue(value: string) {
    this.open();
    this.driver
      .options()
      .find((o) => o.dataset.value === value)
      ?.click();
    return this;
  }
  selected() {
    return this.driver
      .options()
      .filter((o) => o.getAttribute('aria-selected') === 'true')
      .map((o) => o.dataset.value ?? '');
  }
  toggle(label: string) {
    return this.selectByLabel(label);
  }
  chipLabels() {
    return this.driver.chips().map((c) => c.textContent.trim());
  }
  removeChip(label: string) {
    this.driver
      .chips()
      .find((c) => c.textContent.trim() === label)
      ?.querySelector<HTMLElement>('[data-testid$="chip-remove"]')
      ?.click();
    return this;
  }
}

/** Waits on observable state through an injected scheduler, never a fixed sleep. */
export async function selectWaitFor(
  condition: () => boolean,
  scheduler: Pick<SelectScheduler, 'setTimeout'>,
  { interval = 10, attempts = 100 } = {},
): Promise<boolean> {
  for (let i = 0; i < attempts; i += 1) {
    if (condition()) return true;
    await new Promise<void>((resolve) =>
      scheduler.setTimeout(resolve, interval),
    );
  }
  return condition();
}

/** Scrolls a virtual list until the option renders, through the public scroll API. */
export function selectScrollToOption(
  list: { rendered: () => string[]; scrollToOption: (value: string) => void },
  value: string,
): boolean {
  if (list.rendered().includes(value)) return true;
  list.scrollToOption(value);
  return list.rendered().includes(value);
}

export interface SelectAriaState {
  role?: string | null;
  expanded?: string | null;
  controls?: string | null;
  activedescendant?: string | null;
  multiselectable?: string | null;
  options?: { selected: string | null; disabled: string | null }[];
}

/** Returns contract violations; empty means the ARIA contract holds. */
export function selectAssertAria(
  state: SelectAriaState,
  open: boolean,
  multiple = false,
): string[] {
  const issues: string[] = [];
  if (state.role !== 'combobox') issues.push('trigger role must be combobox');
  if (state.expanded !== String(open))
    issues.push('aria-expanded must match open state');
  if (!state.controls) issues.push('aria-controls missing');
  if (open && !state.activedescendant && (state.options?.length ?? 0) > 0)
    issues.push('aria-activedescendant missing');
  if (multiple && state.multiselectable !== 'true')
    issues.push('aria-multiselectable missing');
  state.options?.forEach((o, i) => {
    if (o.selected === null) issues.push(`option ${i} lacks aria-selected`);
  });
  return issues;
}

/** Small local rule engine for the states a select can be in. */
export function selectAudit(
  markup: Document | Element,
): { rule: string; node: string }[] {
  const out: { rule: string; node: string }[] = [];
  markup.querySelectorAll('[role="combobox"]').forEach((el) => {
    if (
      !el.getAttribute('aria-label') &&
      !el.getAttribute('aria-labelledby') &&
      !el.textContent.trim()
    )
      out.push({ rule: 'accessible-name', node: el.tagName });
    if (!el.hasAttribute('aria-expanded'))
      out.push({ rule: 'aria-expanded', node: el.tagName });
  });
  markup.querySelectorAll('[role="option"]').forEach((el) => {
    if (!el.hasAttribute('aria-selected'))
      out.push({ rule: 'aria-selected', node: el.tagName });
  });
  const ids = new Map<string, number>();
  markup
    .querySelectorAll('[id]')
    .forEach((el) => ids.set(el.id, (ids.get(el.id) ?? 0) + 1));
  ids.forEach((n, id) => {
    if (n > 1) out.push({ rule: 'duplicate-id', node: id });
  });
  return out;
}

/** Strips volatile attributes and classes, keeps the semantic structure. */
export const selectSerialize = (html: string): string =>
  html
    .replace(/\s(style|data-popper-[a-z-]+|data-state-transition)="[^"]*"/g, '')
    .replace(/\sclass="([^"]*)"/g, (_, c: string) => {
      const kept = c
        .split(/\s+/)
        .filter((x) => x && !/^(is-|transient-)/.test(x));
      return kept.length ? ` class="${kept.join(' ')}"` : '';
    })
    .replace(/\s+/g, ' ')
    .replace(/> </g, '><')
    .trim();

export function selectRecordEvents(
  target: EventTarget,
  names: readonly string[],
) {
  const trace: { name: string; detail: unknown }[] = [];
  const handlers = names.map((name) => {
    const handler = (e: Event) =>
      trace.push({ name, detail: (e as CustomEvent).detail as unknown });
    target.addEventListener(name, handler);
    return [name, handler] as const;
  });
  return {
    trace,
    names: () => trace.map((t) => t.name),
    stop: () => handlers.forEach(([n, h]) => target.removeEventListener(n, h)),
  };
}

export const selectVisualGallery = (
  sizes = ['sm', 'md', 'lg'],
  themes = ['light', 'dark'],
  states = [
    'rest',
    'open',
    'disabled',
    'error',
    'chips-overflow',
    'rtl',
    'long-label',
  ],
) =>
  sizes.flatMap((size) =>
    themes.flatMap((theme) =>
      states.map((state) => ({
        id: `${size}-${theme}-${state}`,
        size,
        theme,
        state,
      })),
    ),
  );

export const selectKeyMatrix: { state: string; key: string; expect: string }[] =
  [
    { state: 'closed', key: 'ArrowDown', expect: 'opens, first highlighted' },
    { state: 'closed', key: 'Enter', expect: 'opens' },
    { state: 'open', key: 'ArrowDown', expect: 'highlights next' },
    { state: 'open', key: 'Escape', expect: 'closes' },
    { state: 'open', key: 'Enter', expect: 'selects highlighted and closes' },
  ];

/** Executes the matrix against a controller-like object. */
export function selectRunKeyMatrix(
  make: () => { press: (state: string, key: string) => string },
) {
  return selectKeyMatrix.map((row) => ({
    ...row,
    actual: make().press(row.state, row.key),
    pass: make().press(row.state, row.key) === row.expect,
  }));
}

export const selectBrowserMatrix = [
  {
    engine: 'Chromium',
    platforms: ['desktop', 'android'],
    suites: ['unit', 'keyboard', 'touch'],
  },
  { engine: 'Firefox', platforms: ['desktop'], suites: ['unit', 'keyboard'] },
  {
    engine: 'WebKit',
    platforms: ['desktop', 'ios'],
    suites: ['unit', 'keyboard', 'touch'],
  },
] as const;

/** Runs a template through the behaviours it must keep. */
export function selectTemplateConformance(
  render: (label: string) => {
    role: string | null;
    testid: string | null;
    ariaSelected: string | null;
  },
) {
  const sample = render('Alpha');
  return [
    { check: 'keeps option role', pass: sample.role === 'option' },
    { check: 'keeps testid', pass: Boolean(sample.testid) },
    { check: 'exposes aria-selected', pass: sample.ariaSelected !== null },
  ];
}

export interface SelectInventoryItem {
  feature: string;
  tests: string[];
}
export const selectInventorySummary = (
  inventory: readonly SelectInventoryItem[],
) => ({
  features: inventory.length,
  covered: inventory.filter((i) => i.tests.length > 0).length,
  uncovered: inventory
    .filter((i) => i.tests.length === 0)
    .map((i) => i.feature),
});

/** Runs a script N times with seeded jitter and reports divergence. */
export async function selectFlakinessCheck(
  script: (jitter: () => number) => Promise<string>,
  runs: number,
  seed = 1,
) {
  const results = new Set<string>();
  for (let i = 0; i < runs; i += 1)
    results.add(await script(selectRandom(seed + i)));
  return { runs, distinct: results.size, deterministic: results.size === 1 };
}

export function selectBudget(
  measure: () => number,
  budgetMs: number,
  samples = 5,
) {
  const times = Array.from({ length: samples }, measure).sort((a, b) => a - b);
  const median = times[Math.floor(times.length / 2)] ?? 0;
  return { median, budgetMs, pass: median <= budgetMs };
}
