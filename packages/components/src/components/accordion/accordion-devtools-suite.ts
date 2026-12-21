import type { WarAccordion } from './war-accordion.js';

export interface WarAccordionSuiteContext {
  mount(props?: Record<string, unknown>): Promise<WarAccordion>;
  click(el: WarAccordion, value: string): Promise<void>;
  assert(condition: unknown, message: string): void;
  equal(actual: unknown, expected: unknown, message: string): void;
}

export interface WarAccordionSuiteCase {
  id: string;
  group: string;
  name: string;
  /** Source text shown by the docs "show source of test" control. */
  source: string;
  run(ctx: WarAccordionSuiteContext): Promise<void>;
}

export interface WarAccordionSuiteResult {
  id: string;
  group: string;
  name: string;
  pass: boolean;
  error?: string;
}

export interface WarAccordionSuiteOptions {
  /** Breaks `open()` on every mounted accordion to show failing tests. */
  injectRegression?: boolean;
  group?: string;
  host?: ParentNode;
}


/** Runs get settle all. */
export const getSettleAll = async (el: WarAccordion): Promise<void> => {
  await el.updateComplete;
  await Promise.all(el.getItems().map((item) => item.updateComplete));
  await el.updateComplete;
};


/** Runs create suite context. */
export function createSuiteContext(
  options: WarAccordionSuiteOptions = {},
): WarAccordionSuiteContext & { cleanup(): void } {
  const mounted: WarAccordion[] = [];
  const fail = (message: string): never => {
    throw new Error(message);
  };
  return {
    async mount(props = {}) {
      const el = document.createElement(
        'war-accordion-list',
      ) as unknown as WarAccordion;
      el.items = ['a', 'b', 'c'].map((value) => ({
        value,
        header: value,
        content: value,
      }));
      Object.assign(el, { testMode: true }, props);
      if (options.injectRegression) el.open = () => ({ ok: false }) as never;
      ((options.host as Element | undefined) ?? document.body).append(el);
      mounted.push(el);
      await getSettleAll(el);
      return el;
    },
    async click(el, value) {
      if (options.injectRegression) return;
      const item = el.getItems().find((candidate) => candidate.value === value);
      item?.shadowRoot?.querySelector<HTMLElement>('[part=trigger]')?.click();
      await getSettleAll(el);
    },
    assert: (condition, message) => {
      if (!condition) fail(message);
    },
    equal: (actual, expected, message) => {
      const a = JSON.stringify(actual);
      const b = JSON.stringify(expected);
      if (a !== b) fail(`${message}: expected ${b} but got ${a}`);
    },
    cleanup: () => mounted.forEach((el) => el.remove()),
  };
}


/** Runs cases one by one against real elements; failures carry readable messages. */
export async function handleAccordionSuite(
  cases: readonly WarAccordionSuiteCase[],
  options: WarAccordionSuiteOptions = {},
): Promise<WarAccordionSuiteResult[]> {
  const results: WarAccordionSuiteResult[] = [];
  for (const entry of cases) {
    if (options.group && entry.group !== options.group) continue;
    const ctx = createSuiteContext(options);
    try {
      await entry.run(ctx);
      results.push({ id: entry.id, group: entry.group, name: entry.name, pass: true });
    } catch (error) {
      results.push({
        id: entry.id,
        group: entry.group,
        name: entry.name,
        pass: false,
        error: error instanceof Error ? error.message : String(error),
      });
    } finally {
      ctx.cleanup();
    }
  }
  return results;
}


/** Runs get state case. */
const getStateCase = (
  id: string,
  group: string,
  name: string,
  run: WarAccordionSuiteCase['run'],
): WarAccordionSuiteCase => ({ id, group, name, source: run.toString(), run });


/** State logic: controlled/uncontrolled, single/multiple, collapsible. */
export const accordionStateSuite: readonly WarAccordionSuiteCase[] = [
  getStateCase('state-1', 'uncontrolled', 'defaultValue opens its item', async (t) => {
    const el = await t.mount({ defaultValue: 'b' });
    t.equal(el.getExpanded(), ['b'], 'defaultValue');
  }),
  getStateCase('state-2', 'uncontrolled', 'open() expands through the API', async (t) => {
    const el = await t.mount();
    el.open('a');
    await getSettleAll(el);
    t.equal(el.getExpanded(), ['a'], 'open');
  }),
  getStateCase('state-3', 'modes', 'single mode closes the previous item', async (t) => {
    const el = await t.mount({ expandMode: 'single' });
    await t.click(el, 'a');
    await t.click(el, 'b');
    t.equal(el.getExpanded(), ['b'], 'single');
  }),
  getStateCase('state-4', 'modes', 'multiple mode keeps both items open', async (t) => {
    const el = await t.mount({ expandMode: 'multiple' });
    await t.click(el, 'a');
    await t.click(el, 'b');
    t.equal(el.getExpanded(), ['a', 'b'], 'multiple');
  }),
  getStateCase('state-5', 'modes', 'switching multiple to single keeps the first item', async (t) => {
    const el = await t.mount({ expandMode: 'multiple' });
    await t.click(el, 'a');
    await t.click(el, 'b');
    el.expandMode = 'single';
    await getSettleAll(el);
    t.equal(el.getExpanded(), ['a'], 'normalized');
  }),
  getStateCase('state-6', 'collapsible', 'collapsible=false keeps one item open', async (t) => {
    const el = await t.mount({ expandMode: 'single', collapsible: false, defaultValue: 'a' });
    await t.click(el, 'a');
    t.equal(el.getExpanded(), ['a'], 'last item stays open');
  }),
  getStateCase('state-7', 'controlled', 'a controlled value ignores internal toggles', async (t) => {
    const el = await t.mount({ value: 'a' });
    await t.click(el, 'b');
    t.equal(el.getExpanded(), ['a'], 'controlled');
    el.value = 'b';
    await getSettleAll(el);
    t.equal(el.getExpanded(), ['b'], 'parent update applied');
  }),
  getStateCase('state-8', 'events', 'value-change fires once per user change, never on prop sync', async (t) => {
    const el = await t.mount();
    const seen: unknown[] = [];
    el.on('value-change', (event) => seen.push(event.detail.value));
    await t.click(el, 'a');
    t.equal(seen.length, 1, 'user change');
    el.value = 'c';
    await getSettleAll(el);
    t.equal(seen.length, 1, 'prop sync');
  }),
];


export interface WarAccordionKeyStep {
  key: string;
  /** Item value expected to hold focus after the key. */
  focus: string;
}

export interface WarAccordionKeyScenario {
  id: string;
  name: string;
  props?: Record<string, unknown>;
  start: string;
  steps: readonly WarAccordionKeyStep[];
}

export interface WarAccordionKeyStepResult extends WarAccordionKeyStep {
  actual: string | undefined;
  pass: boolean;
}


/** Scenarios over a, b, c, d where c is disabled. */
export const accordionKeyboardScenarios: readonly WarAccordionKeyScenario[] = [
  { id: 'vertical', name: 'ArrowDown and ArrowUp move between triggers, skipping disabled', start: 'a',
    steps: [{ key: 'ArrowDown', focus: 'b' }, { key: 'ArrowDown', focus: 'd' }, { key: 'ArrowUp', focus: 'b' }] },
  { id: 'wrap', name: 'ArrowDown wraps from the last trigger to the first', start: 'd',
    steps: [{ key: 'ArrowDown', focus: 'a' }, { key: 'ArrowUp', focus: 'd' }] },
  { id: 'no-wrap', name: 'loopFocus=false stops at the ends', props: { loopFocus: false }, start: 'd',
    steps: [{ key: 'ArrowDown', focus: 'd' }, { key: 'Home', focus: 'a' }, { key: 'ArrowUp', focus: 'a' }] },
  { id: 'home-end', name: 'Home and End go to the first and last enabled trigger', start: 'b',
    steps: [{ key: 'End', focus: 'd' }, { key: 'Home', focus: 'a' }] },
  { id: 'horizontal', name: 'Horizontal orientation uses ArrowRight and ArrowLeft', props: { orientation: 'horizontal' }, start: 'a',
    steps: [{ key: 'ArrowRight', focus: 'b' }, { key: 'ArrowLeft', focus: 'a' }, { key: 'ArrowDown', focus: 'a' }] },
  { id: 'rtl', name: 'RTL mirrors the horizontal arrows', props: { orientation: 'horizontal', dir: 'rtl' }, start: 'a',
    steps: [{ key: 'ArrowLeft', focus: 'b' }, { key: 'ArrowRight', focus: 'a' }] },
];


/** Runs get trigger of. */
export const getTriggerOf = (el: WarAccordion, value: string): HTMLElement | null =>
  el.getItems().find((item) => item.value === value)?.shadowRoot?.querySelector<HTMLElement>('[part=trigger]') ?? null;


/** Runs get focused value. */
export const getFocusedValue = (el: WarAccordion): string | undefined =>
  el.getItems().find((item) => {
    try {
      return Boolean(item.shadowRoot?.activeElement);
    } catch {
      return false;
    }
  })?.value;


/** Replays one scenario with real keydown events on the live accordion. */
export async function getReplayAccordionKeyScenario(
  scenario: WarAccordionKeyScenario,
  host: ParentNode = document.body,
  onStep?: (result: WarAccordionKeyStepResult) => void,
): Promise<WarAccordionKeyStepResult[]> {
  const el = document.createElement('war-accordion-list') as unknown as WarAccordion;
  el.items = ['a', 'b', 'c', 'd'].map((value) => ({ value, header: value, content: value, disabled: value === 'c' }));
  Object.assign(el, { testMode: true }, scenario.props);
  (host as Element).append(el);
  await getSettleAll(el);
  const results: WarAccordionKeyStepResult[] = [];
  try {
    getTriggerOf(el, scenario.start)?.focus();
    for (const step of scenario.steps) {
      const target = getTriggerOf(el, getFocusedValue(el) ?? scenario.start)!;
      target.dispatchEvent(new KeyboardEvent('keydown', { key: step.key, bubbles: true, composed: true, cancelable: true }));
      await getSettleAll(el);
      const focused = getFocusedValue(el);
      const result = { ...step, actual: focused, pass: focused === step.focus };
      results.push(result);
      onStep?.(result);
    }
  } finally {
    el.remove();
  }
  return results;
}
export { getSettleAll as settleAll };
export { handleAccordionSuite as runAccordionSuite };
export { getTriggerOf as triggerOf };
export { getFocusedValue as focusedValue };
export { getReplayAccordionKeyScenario as replayAccordionKeyScenario };
