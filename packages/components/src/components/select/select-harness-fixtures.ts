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
