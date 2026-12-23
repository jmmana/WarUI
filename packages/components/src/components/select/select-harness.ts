import { selectRandom } from './select-harness-fixtures.js';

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
export type { SelectTestIdPart, SelectTestConfig, SelectScheduler } from './select-harness-fixtures.js';
export { selectTestIdParts, selectTestId, selectOptionTestId, selectTestConfig, selectCreateScheduler, selectDebounced, selectSeededIds, selectRandom, selectFixtures } from './select-harness-fixtures.js';
export type { SelectDriver, SelectAriaState } from './select-harness-driver.js';
export { selectDomDriver, SelectPageObject, selectWaitFor, selectScrollToOption, selectAssertAria } from './select-harness-driver.js';
