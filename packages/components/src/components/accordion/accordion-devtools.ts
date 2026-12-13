import type { WarAccordion } from './war-accordion.js';
import type { WarAccordionItem } from './war-accordion-item.js';

export type WarAccordionSelectorFormat = 'testid' | 'role' | 'css';
export type WarAccordionInspectPart = 'root' | 'item' | 'trigger' | 'panel';

export interface WarAccordionInspectEntry {
  part: WarAccordionInspectPart;
  element: HTMLElement;
  testId: string | null;
  state: string;
  selector: string;
}
export interface WarAccordionSelectorCopy {
  part: WarAccordionInspectPart;
  selector: string;
}
export interface WarAccordionInspectorOptions {
  format?: WarAccordionSelectorFormat;
  onSelectorCopy?: (copy: WarAccordionSelectorCopy) => void;
}

const nameOf = (item: WarAccordionItem): string =>
  (item.header || item.getAttribute('value') || '').trim();

function selectorFor(
  part: WarAccordionInspectPart,
  element: HTMLElement,
  item: WarAccordionItem | undefined,
  format: WarAccordionSelectorFormat,
  scope: string,
): string {
  const testId = element.getAttribute('data-testid');
  if (format === 'testid')
    return testId ? `[data-testid="${testId}"]` : `${scope} ${part}`;
  if (format === 'role') {
    const name = item ? nameOf(item) : '';
    if (part === 'trigger')
      return `getByRole('button', { name: '${name}', expanded: ${item?.expanded ?? false} })`;
    if (part === 'panel') return `getByRole('region', { name: '${name}' })`;
    if (part === 'item') return `getByRole('heading', { name: '${name}' })`;
    return `getByRole('group')`;
  }
  const value = item?.getAttribute('value');
  if (part === 'root') return scope;
  const base = `${scope} war-accordion-item[value="${value}"]`;
  return part === 'item' ? base : `${base} ::part(${part})`;
}

/** Lists every inspectable part with its test ID, state and selector. */
export function inspectAccordion(
  accordion: WarAccordion,
  format: WarAccordionSelectorFormat = 'testid',
): WarAccordionInspectEntry[] {
  const scope = accordion.id
    ? `war-accordion-list#${accordion.id}`
    : 'war-accordion-list';
  const entries: WarAccordionInspectEntry[] = [
    {
      part: 'root',
      element: accordion,
      testId: accordion.getAttribute('data-testid'),
      state: 'root',
      selector: selectorFor('root', accordion, undefined, format, scope),
    },
  ];
  for (const item of accordion.getItems()) {
    const state = item.expanded ? 'open' : 'closed';
    const parts: [WarAccordionInspectPart, HTMLElement | null][] = [
      ['item', item],
      ['trigger', item.shadowRoot?.querySelector('[part=trigger]') ?? null],
      ['panel', item.shadowRoot?.querySelector('.panel') ?? null],
    ];
    for (const [part, element] of parts)
      if (element)
        entries.push({
          part,
          element,
          testId: element.getAttribute('data-testid'),
          state,
          selector: selectorFor(part, element, item, format, scope),
        });
  }
  return entries;
}

export interface WarTestInspector {
  readonly active: boolean;
  format: WarAccordionSelectorFormat;
  enable(): void;
  disable(): void;
  copy(part: WarAccordionInspectPart, element: HTMLElement): string | undefined;
}

/**
 * Opt-in overlay: outlines are aria-hidden and ignore pointer events, so layout,
 * focus order and the accessibility tree stay untouched. Import it explicitly.
 */
export function createWarTestInspector(
  accordion: WarAccordion,
  options: WarAccordionInspectorOptions = {},
): WarTestInspector {
  let overlay: HTMLElement | undefined;
  const inspector: WarTestInspector = {
    format: options.format ?? 'testid',
    get active() {
      return overlay !== undefined;
    },
    enable() {
      if (overlay) return;
      overlay = accordion.ownerDocument.createElement('div');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.setAttribute('data-war-inspector', '');
      overlay.setAttribute('inert', '');
      for (const entry of inspectAccordion(accordion, inspector.format)) {
        const mark = accordion.ownerDocument.createElement('span');
        mark.setAttribute('data-part', entry.part);
        mark.setAttribute('data-state', entry.state);
        mark.textContent = entry.selector;
        overlay.append(mark);
      }
      accordion.after(overlay);
    },
    disable() {
      overlay?.remove();
      overlay = undefined;
    },
    copy(part, element) {
      const entry = inspectAccordion(accordion, inspector.format).find(
        (candidate) => candidate.part === part && candidate.element === element,
      );
      if (!entry) return undefined;
      options.onSelectorCopy?.({ part, selector: entry.selector });
      return entry.selector;
    },
  };
  return inspector;
}

/** One primitive per framework: run a DOM function in the page and return its result. */
export type WarAccordionEvaluate = <A, R>(
  fn: (arg: A) => R | Promise<R>,
  arg: A,
) => Promise<R>;
export interface WarAccordionPageDriver {
  evaluate: WarAccordionEvaluate;
}
export type WarAccordionPageLocate = 'prefix' | 'role';

/** Adapter for Playwright pages (anything with `evaluate`). */
export const playwrightAccordionDriver = (page: {
  evaluate: WarAccordionEvaluate;
}): WarAccordionPageDriver => ({ evaluate: (fn, arg) => page.evaluate(fn, arg) });
/** Adapter for WebDriver sessions (anything with `executeScript`). */
export const webdriverAccordionDriver = (driver: {
  executeScript: (script: string, ...args: unknown[]) => Promise<unknown>;
}): WarAccordionPageDriver => ({
  evaluate: async (fn, arg) =>
    (await driver.executeScript(
      `return (${fn.toString()})(arguments[0]);`,
      arg,
    )) as never,
});
/** Adapter for Cypress (`cy.window()`); resolves through a promise. */
export const cypressAccordionDriver = (cy: {
  window: () => { then: (callback: (win: Window) => void) => unknown };
}): WarAccordionPageDriver => ({
  evaluate: (fn, arg) =>
    new Promise((resolve, reject) => {
      cy.window().then((win) => {
        void Promise.resolve(fn.call(win, arg)).then(resolve, reject);
      });
    }),
});

interface PageArg {
  scope: string;
  by: WarAccordionPageLocate;
  name?: string;
  action?: 'names' | 'expanded' | 'expand' | 'collapse' | 'idle';
}
function pageScript(arg: PageArg): unknown {
  const root =
    arg.by === 'role'
      ? document.querySelector(`war-accordion-list[aria-label="${arg.scope}"]`)
      : document.querySelector(
          `war-accordion-list[data-testid="${arg.scope}"], war-accordion-list#${arg.scope}`,
        );
  const list = root as unknown as {
    getItems(): (HTMLElement & {
      header: string;
      expanded: boolean;
      updateComplete: Promise<unknown>;
      transitionEnd(): Promise<unknown>;
      shadowRoot: ShadowRoot;
    })[];
  } | null;
  if (!list) throw new Error(`Accordion "${arg.scope}" not found`);
  const all = list.getItems();
  const find = () => {
    const hit = all.find((item) => item.header.trim() === arg.name);
    if (!hit) throw new Error(`Item "${arg.name}" not found`);
    return hit;
  };
  const idle = () =>
    Promise.all(all.map((i) => i.updateComplete.then(() => i.transitionEnd())));
  switch (arg.action) {
    case 'names':
      return all.map((item) => item.header.trim());
    case 'expanded':
      return all.filter((item) => item.expanded).map((i) => i.header.trim());
    case 'idle':
      return idle().then(() => true);
    default: {
      const item = find();
      if (item.expanded !== (arg.action === 'expand'))
        item.shadowRoot.querySelector<HTMLElement>('[part=trigger]')!.click();
      return idle().then(() => true);
    }
  }
}

export class WarAccordionItemPage {
  constructor(
    private readonly page: AccordionPage,
    readonly name: string,
  ) {}
  async expand(): Promise<void> {
    await this.page.run('expand', this.name);
  }
  async collapse(): Promise<void> {
    await this.page.run('collapse', this.name);
  }
  async isExpanded(): Promise<boolean> {
    return (await this.page.expandedItems()).includes(this.name);
  }
}

/** Page object: same methods for every framework adapter; actions wait for idle. */
export class AccordionPage {
  constructor(
    private readonly driver: WarAccordionPageDriver,
    readonly scope: string,
    readonly by: WarAccordionPageLocate = 'prefix',
  ) {}
  /** @internal */
  run<R>(action: NonNullable<PageArg['action']>, name?: string): Promise<R> {
    return this.driver.evaluate(pageScript, {
      scope: this.scope,
      by: this.by,
      name,
      action,
    }) as Promise<R>;
  }
  item(name: string): WarAccordionItemPage {
    return new WarAccordionItemPage(this, name);
  }
  itemNames(): Promise<string[]> {
    return this.run('names');
  }
  expandedItems(): Promise<string[]> {
    return this.run('expanded');
  }
  async waitIdle(): Promise<void> {
    await this.run('idle');
  }
}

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

const settleAll = async (el: WarAccordion): Promise<void> => {
  await el.updateComplete;
  await Promise.all(el.getItems().map((item) => item.updateComplete));
  await el.updateComplete;
};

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
      await settleAll(el);
      return el;
    },
    async click(el, value) {
      if (options.injectRegression) return;
      const item = el.getItems().find((candidate) => candidate.value === value);
      item?.shadowRoot?.querySelector<HTMLElement>('[part=trigger]')?.click();
      await settleAll(el);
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
export async function runAccordionSuite(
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

const stateCase = (
  id: string,
  group: string,
  name: string,
  run: WarAccordionSuiteCase['run'],
): WarAccordionSuiteCase => ({ id, group, name, source: run.toString(), run });

/** State logic: controlled/uncontrolled, single/multiple, collapsible. */
export const accordionStateSuite: readonly WarAccordionSuiteCase[] = [
  stateCase('state-1', 'uncontrolled', 'defaultValue opens its item', async (t) => {
    const el = await t.mount({ defaultValue: 'b' });
    t.equal(el.getExpanded(), ['b'], 'defaultValue');
  }),
  stateCase('state-2', 'uncontrolled', 'open() expands through the API', async (t) => {
    const el = await t.mount();
    el.open('a');
    await settleAll(el);
    t.equal(el.getExpanded(), ['a'], 'open');
  }),
  stateCase('state-3', 'modes', 'single mode closes the previous item', async (t) => {
    const el = await t.mount({ expandMode: 'single' });
    await t.click(el, 'a');
    await t.click(el, 'b');
    t.equal(el.getExpanded(), ['b'], 'single');
  }),
  stateCase('state-4', 'modes', 'multiple mode keeps both items open', async (t) => {
    const el = await t.mount({ expandMode: 'multiple' });
    await t.click(el, 'a');
    await t.click(el, 'b');
    t.equal(el.getExpanded(), ['a', 'b'], 'multiple');
  }),
  stateCase('state-5', 'modes', 'switching multiple to single keeps the first item', async (t) => {
    const el = await t.mount({ expandMode: 'multiple' });
    await t.click(el, 'a');
    await t.click(el, 'b');
    el.expandMode = 'single';
    await settleAll(el);
    t.equal(el.getExpanded(), ['a'], 'normalized');
  }),
  stateCase('state-6', 'collapsible', 'collapsible=false keeps one item open', async (t) => {
    const el = await t.mount({ expandMode: 'single', collapsible: false, defaultValue: 'a' });
    await t.click(el, 'a');
    t.equal(el.getExpanded(), ['a'], 'last item stays open');
  }),
  stateCase('state-7', 'controlled', 'a controlled value ignores internal toggles', async (t) => {
    const el = await t.mount({ value: 'a' });
    await t.click(el, 'b');
    t.equal(el.getExpanded(), ['a'], 'controlled');
    el.value = 'b';
    await settleAll(el);
    t.equal(el.getExpanded(), ['b'], 'parent update applied');
  }),
  stateCase('state-8', 'events', 'value-change fires once per user change, never on prop sync', async (t) => {
    const el = await t.mount();
    const seen: unknown[] = [];
    el.on('value-change', (event) => seen.push(event.detail.value));
    await t.click(el, 'a');
    t.equal(seen.length, 1, 'user change');
    el.value = 'c';
    await settleAll(el);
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

const triggerOf = (el: WarAccordion, value: string): HTMLElement | null =>
  el.getItems().find((item) => item.value === value)?.shadowRoot?.querySelector<HTMLElement>('[part=trigger]') ?? null;

const focusedValue = (el: WarAccordion): string | undefined =>
  el.getItems().find((item) => {
    try {
      return Boolean(item.shadowRoot?.activeElement);
    } catch {
      return false;
    }
  })?.value;

/** Replays one scenario with real keydown events on the live accordion. */
export async function replayAccordionKeyScenario(
  scenario: WarAccordionKeyScenario,
  host: ParentNode = document.body,
  onStep?: (result: WarAccordionKeyStepResult) => void,
): Promise<WarAccordionKeyStepResult[]> {
  const el = document.createElement('war-accordion-list') as unknown as WarAccordion;
  el.items = ['a', 'b', 'c', 'd'].map((value) => ({ value, header: value, content: value, disabled: value === 'c' }));
  Object.assign(el, { testMode: true }, scenario.props);
  (host as Element).append(el);
  await settleAll(el);
  const results: WarAccordionKeyStepResult[] = [];
  try {
    triggerOf(el, scenario.start)?.focus();
    for (const step of scenario.steps) {
      const target = triggerOf(el, focusedValue(el) ?? scenario.start)!;
      target.dispatchEvent(new KeyboardEvent('keydown', { key: step.key, bubbles: true, composed: true, cancelable: true }));
      await settleAll(el);
      const focused = focusedValue(el);
      const result = { ...step, actual: focused, pass: focused === step.focus };
      results.push(result);
      onStep?.(result);
    }
  } finally {
    el.remove();
  }
  return results;
}

export type WarAccordionAxeImpact = 'minor' | 'moderate' | 'serious' | 'critical';
export interface WarAccordionAxeViolation {
  id: string;
  impact: WarAccordionAxeImpact;
  help: string;
  target: string;
  /** `component` for WarAccordion's own markup, `content` for consumer panel content. */
  source: 'component' | 'content';
}
export interface WarAccordionAxeReport {
  violations: WarAccordionAxeViolation[];
  checked: number;
}
/** Minimal axe-core surface so CI can pass the real engine. */
export interface WarAccordionAxeEngine {
  run(
    context: Element,
    options?: unknown,
  ): Promise<{
    violations: {
      id: string;
      impact?: string | null;
      help: string;
      nodes: { target: unknown[] }[];
    }[];
  }>;
}

const accessibleName = (trigger: HTMLElement): string => {
  const label = trigger.getAttribute('aria-label');
  if (label) return label.trim();
  const walk = (node: Node): string =>
    node.nodeType === 3
      ? (node.textContent ?? '')
      : node instanceof Element && node.getAttribute('aria-hidden') === 'true'
        ? ''
        : [...node.childNodes].map(walk).join(' ');
  return walk(trigger).replace(/\s+/g, ' ').trim();
};

/** Built-in structural audit of trigger roles, aria-expanded, aria-controls, region labels and headings. */
export function auditAccordionAccessibility(
  accordion: WarAccordion,
): WarAccordionAxeReport {
  const violations: WarAccordionAxeViolation[] = [];
  let checked = 0;
  for (const item of accordion.getItems()) {
    const root = item.shadowRoot;
    if (!root) continue;
    const label = item.header || item.value;
    const add = (
      id: string,
      impact: WarAccordionAxeImpact,
      help: string,
    ): void => {
      violations.push({ id, impact, help, target: `war-accordion-item[value="${item.value}"]`, source: 'component' });
    };
    const trigger = root.querySelector<HTMLElement>('[part=trigger]');
    const panel = root.querySelector<HTMLElement>('.panel');
    const heading = root.querySelector<HTMLElement>('[role=heading]');
    checked += 1;
    if (!trigger) {
      add('button-name', 'critical', `${label}: trigger missing`);
      continue;
    }
    if (!accessibleName(trigger)) add('button-name', 'critical', `${label}: trigger needs an accessible name`);
    if (!trigger.hasAttribute('aria-expanded')) add('aria-required-attr', 'critical', `${label}: aria-expanded missing`);
    const controls = trigger.getAttribute('aria-controls');
    if (controls && !root.getElementById(controls))
      add('aria-valid-attr-value', 'critical', `${label}: aria-controls points to a missing panel`);
    if (!heading) add('heading-order', 'moderate', `${label}: trigger is not inside a heading`);
    else {
      const level = Number(heading.getAttribute('aria-level'));
      if (!(level >= 1 && level <= 6)) add('heading-order', 'moderate', `${label}: invalid heading level ${level}`);
    }
    if (panel && panel.getAttribute('role') === 'region' && !panel.hasAttribute('aria-labelledby') && !panel.hasAttribute('aria-label'))
      add('aria-region-name', 'serious', `${label}: region needs a name`);
    for (const decorative of root.querySelectorAll('.indicator'))
      if (decorative.getAttribute('aria-hidden') !== 'true' && trigger.contains(decorative))
        add('aria-hidden-icon', 'moderate', `${label}: decorative icon is exposed`);
  }
  return { violations, checked };
}

/** Runs the built-in audit and, when given, the real axe engine on the demo subtree only. */
export async function runAxe(
  accordion: WarAccordion,
  axe?: WarAccordionAxeEngine,
): Promise<WarAccordionAxeReport> {
  const report = auditAccordionAccessibility(accordion);
  if (axe) {
    const result = await axe.run(accordion);
    for (const violation of result.violations)
      report.violations.push({
        id: violation.id,
        impact: (violation.impact ?? 'minor') as WarAccordionAxeImpact,
        help: violation.help,
        target: JSON.stringify(violation.nodes[0]?.target?.[0] ?? '').replace(/^"|"$/g, ''),
        source: 'content',
      });
  }
  return report;
}

/** True when any serious or critical violation is present, which fails CI. */
export const hasBlockingAxeViolation = (report: WarAccordionAxeReport): boolean =>
  report.violations.some((v) => v.impact === 'serious' || v.impact === 'critical');

export interface WarAccordionAxNode {
  role: string;
  name: string;
  level?: number;
  expanded?: boolean;
  disabled?: boolean;
  controls?: string;
  children: WarAccordionAxNode[];
}

/** Role, name and state tree; hidden panels and decorative icons are excluded. */
export function getAccessibilityTree(accordion: WarAccordion): WarAccordionAxNode {
  const children: WarAccordionAxNode[] = [];
  for (const item of accordion.getItems()) {
    const root = item.shadowRoot;
    const trigger = root?.querySelector<HTMLElement>('[part=trigger]');
    if (!root || !trigger) continue;
    const heading = root.querySelector<HTMLElement>('[role=heading]');
    const name = accessibleName(trigger);
    const controls = trigger.getAttribute('aria-controls') ?? undefined;
    const button: WarAccordionAxNode = {
      role: 'button',
      name,
      expanded: trigger.getAttribute('aria-expanded') === 'true',
      disabled: trigger.getAttribute('aria-disabled') === 'true' || undefined,
      controls: controls ? 'region' : undefined,
      children: [],
    };
    const node: WarAccordionAxNode = {
      role: 'heading',
      name,
      level: Number(heading?.getAttribute('aria-level') ?? 0) || undefined,
      children: [button],
    };
    children.push(node);
    const panel = root.querySelector<HTMLElement>('.panel');
    if (panel && item.expanded && !panel.hidden)
      children.push({ role: 'region', name, children: [] });
  }
  return { role: 'group', name: accordion.getAttribute('aria-label') ?? '', children };
}

/** Deterministic text form: one indented line per node, flags in fixed order. */
export function serializeAccessibilityTree(node: WarAccordionAxNode, depth = 0): string {
  const flags = [
    node.level !== undefined ? `level=${node.level}` : '',
    node.expanded !== undefined ? `expanded=${node.expanded}` : '',
    node.disabled ? 'disabled' : '',
    node.controls ? `controls=${node.controls}` : '',
  ].filter(Boolean);
  const line = `${'  '.repeat(depth)}${node.role} "${node.name}"${flags.length ? ` [${flags.join(' ')}]` : ''}`;
  return [line, ...node.children.map((child) => serializeAccessibilityTree(child, depth + 1))].join('\n');
}

export interface WarAccordionSnapshotMatch {
  pass: boolean;
  actual: string;
  /** Lines prefixed with - (expected) and + (actual); empty when equal. */
  diff: string[];
}

export function toMatchAccessibilitySnapshot(
  accordion: WarAccordion,
  snapshot: string,
): WarAccordionSnapshotMatch {
  const actual = serializeAccessibilityTree(getAccessibilityTree(accordion));
  if (actual === snapshot.trim()) return { pass: true, actual, diff: [] };
  const a = actual.split('\n');
  const e = snapshot.trim().split('\n');
  const diff: string[] = [];
  for (let i = 0; i < Math.max(a.length, e.length); i += 1)
    if (a[i] !== e[i]) {
      if (e[i] !== undefined) diff.push(`- ${e[i]}`);
      if (a[i] !== undefined) diff.push(`+ ${a[i]}`);
    }
  return { pass: false, actual, diff };
}

export interface WarAccordionVisualVariant {
  id: string;
  theme: 'light' | 'dark' | 'high-contrast';
  density: 'compact' | 'comfortable' | 'spacious';
  state: 'collapsed' | 'expanded' | 'focus-visible' | 'disabled';
  dir: 'ltr' | 'rtl';
  forcedColors: boolean;
}
export type WarAccordionVisualFilter = Partial<
  Omit<WarAccordionVisualVariant, 'id'>
>;

/** Every documented combination; forced-colors is captured only for the high-contrast theme (Chromium). */
export function accordionVisualMatrix(
  filter: WarAccordionVisualFilter = {},
): WarAccordionVisualVariant[] {
  const out: WarAccordionVisualVariant[] = [];
  for (const theme of ['light', 'dark', 'high-contrast'] as const)
    for (const density of ['compact', 'comfortable', 'spacious'] as const)
      for (const state of ['collapsed', 'expanded', 'focus-visible', 'disabled'] as const)
        for (const dir of ['ltr', 'rtl'] as const)
          for (const forcedColors of theme === 'high-contrast' ? [false, true] : [false]) {
            const variant = { theme, density, state, dir, forcedColors };
            if (Object.entries(filter).every(([k, v]) => variant[k as keyof typeof variant] === v))
              out.push({ id: [theme, density, state, dir, forcedColors ? 'forced' : ''].filter(Boolean).join('-'), ...variant });
          }
  return out;
}

/** Applies a variant to a live accordion so it can be rendered next to its baseline. */
export function applyVisualVariant(accordion: WarAccordion, variant: WarAccordionVisualVariant): void {
  accordion.dir = variant.dir;
  accordion.density = variant.density;
  accordion.setAttribute('data-theme', variant.theme);
  accordion.toggleAttribute('data-forced-colors', variant.forcedColors);
  accordion.testMode = true;
  const first = accordion.getItems()[0];
  if (!first) return;
  first.disabled = variant.state === 'disabled';
  if (variant.state === 'expanded') accordion.open(first.value);
  if (variant.state === 'focus-visible')
    first.shadowRoot?.querySelector<HTMLElement>('[part=trigger]')?.focus();
}

export const WAR_ACCORDION_VISUAL_THRESHOLD = 0.01;
export interface WarAccordionPixelDiff {
  /** Fraction of differing pixels, 0..1. */
  ratio: number;
  differing: number;
  pass: boolean;
}

/** Compares two RGBA buffers; a pixel differs when any channel moves by more than `channelTolerance`. */
export function diffBaseline(
  baseline: ArrayLike<number>,
  live: ArrayLike<number>,
  { threshold = WAR_ACCORDION_VISUAL_THRESHOLD, channelTolerance = 2 } = {},
): WarAccordionPixelDiff {
  if (baseline.length !== live.length)
    return { ratio: 1, differing: Math.ceil(Math.max(baseline.length, live.length) / 4), pass: false };
  let differing = 0;
  for (let i = 0; i < baseline.length; i += 4)
    for (let c = 0; c < 4; c += 1)
      if (Math.abs(baseline[i + c]! - live[i + c]!) > channelTolerance) {
        differing += 1;
        break;
      }
  const total = baseline.length / 4 || 1;
  const ratio = differing / total;
  return { ratio, differing, pass: ratio <= threshold };
}

export type WarAccordionSuiteName = 'unit' | 'interaction' | 'visual' | 'axe';
export type WarAccordionCellStatus = 'pass' | 'fail' | 'none';
export interface WarAccordionCiArtifact {
  browser: string;
  engine: 'chromium' | 'firefox' | 'webkit';
  version: string;
  suite: WarAccordionSuiteName;
  passed: number;
  failed: number;
  date: string;
  /** Tracked issue URL for a known limitation. */
  limitation?: { note: string; issue: string };
}
export interface WarAccordionMatrixCell {
  suite: WarAccordionSuiteName;
  status: WarAccordionCellStatus;
  /** Text label so status never relies on colour alone. */
  label: 'Pass' | 'Fail' | 'No data';
  passed: number;
  failed: number;
  date?: string;
  limitation?: { note: string; issue: string };
}
export interface WarAccordionMatrixRow {
  browser: string;
  engine: WarAccordionCiArtifact['engine'];
  version: string;
  cells: WarAccordionMatrixCell[];
}
export interface WarAccordionSupportMatrix {
  rows: WarAccordionMatrixRow[];
  stale: boolean;
}
const suites: WarAccordionSuiteName[] = ['unit', 'interaction', 'visual', 'axe'];

/** Builds the matrix from CI artifacts only; a missing suite is reported as no data, never as a pass. */
export function buildSupportMatrix(
  artifacts: readonly WarAccordionCiArtifact[],
  now: Date = new Date(),
  staleDays = 14,
): WarAccordionSupportMatrix {
  const rows = new Map<string, WarAccordionMatrixRow>();
  for (const a of artifacts) {
    if (a.limitation && !/^https?:\/\//.test(a.limitation.issue))
      throw new TypeError(`Limitation for ${a.browser} ${a.version} must link to a tracked issue`);
    const key = `${a.browser}@${a.version}`;
    const row = rows.get(key) ?? {
      browser: a.browser, engine: a.engine, version: a.version,
      cells: suites.map((suite) => ({ suite, status: 'none' as const, label: 'No data' as const, passed: 0, failed: 0 })),
    };
    const index = suites.indexOf(a.suite);
    const status = a.failed > 0 ? 'fail' : 'pass';
    row.cells[index] = {
      suite: a.suite, status, label: status === 'pass' ? 'Pass' : 'Fail',
      passed: a.passed, failed: a.failed, date: a.date, limitation: a.limitation,
    };
    rows.set(key, row);
  }
  const newest = Math.max(0, ...artifacts.map((a) => Date.parse(a.date)));
  return {
    rows: [...rows.values()],
    stale: artifacts.length === 0 || now.getTime() - newest > staleDays * 86_400_000,
  };
}

export function filterSupportMatrix(
  matrix: WarAccordionSupportMatrix,
  filter: { engine?: string; suite?: WarAccordionSuiteName; limitationsOnly?: boolean },
): WarAccordionMatrixRow[] {
  return matrix.rows
    .filter((row) => !filter.engine || row.engine === filter.engine)
    .filter((row) => !filter.limitationsOnly || row.cells.some((c) => c.limitation))
    .map((row) => (filter.suite ? { ...row, cells: row.cells.filter((c) => c.suite === filter.suite) } : row));
}

export function detectBrowser(userAgent: string): { engine: WarAccordionCiArtifact['engine'] | 'unknown'; browser: string; version: string; supported: boolean } {
  const pick = (re: RegExp): string => re.exec(userAgent)?.[1] ?? '0';
  if (/Firefox\//.test(userAgent)) return { engine: 'firefox', browser: 'Firefox', version: pick(/Firefox\/(\d+)/), supported: true };
  if (/Chrome\/|Chromium\/|Edg\//.test(userAgent)) return { engine: 'chromium', browser: 'Chromium', version: pick(/Chrom(?:e|ium)\/(\d+)/), supported: true };
  if (/Safari\//.test(userAgent)) return { engine: 'webkit', browser: 'WebKit', version: pick(/Version\/(\d+)/), supported: true };
  return { engine: 'unknown', browser: 'Unknown', version: '0', supported: false };
}

export interface WarAccordionSmokeResult { check: string; pass: boolean }
/** Basic expand, collapse and keyboard behaviour on a throwaway accordion. */
export async function runAccordionSmokeTest(host: ParentNode = document.body): Promise<WarAccordionSmokeResult[]> {
  const el = document.createElement('war-accordion-list') as unknown as WarAccordion;
  el.items = ['a', 'b'].map((value) => ({ value, header: value, content: value }));
  el.testMode = true;
  (host as Element).append(el);
  await settleAll(el);
  const out: WarAccordionSmokeResult[] = [];
  try {
    el.open('a');
    await settleAll(el);
    out.push({ check: 'expand', pass: el.getExpanded().includes('a') });
    el.close('a');
    await settleAll(el);
    out.push({ check: 'collapse', pass: !el.getExpanded().includes('a') });
    const trigger = triggerOf(el, 'a');
    trigger?.focus();
    trigger?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true, cancelable: true }));
    await settleAll(el);
    out.push({ check: 'keyboard', pass: focusedValue(el) === 'b' });
  } finally {
    el.remove();
  }
  return out;
}

export interface WarAccordionPoint { x: number; y: number; time?: number }
export type WarAccordionGesture = 'tap' | 'swipe';
/** A pointer that moves more than `moveThreshold` CSS px between down and up is a swipe and must not toggle. */
export function classifyPointerGesture(
  down: WarAccordionPoint,
  up: WarAccordionPoint,
  { moveThreshold = 10 } = {},
): WarAccordionGesture {
  return Math.hypot(up.x - down.x, up.y - down.y) > moveThreshold ? 'swipe' : 'tap';
}

export interface WarAccordionTargetSize {
  value: string;
  width: number;
  height: number;
  /** `ok` meets `recommended`, `warn` meets only `minimum`, `fail` is below `minimum`. */
  level: 'ok' | 'warn' | 'fail';
}
/** Measures every trigger: 44px is the touch recommendation, 24px the WCAG 2.2 minimum. */
export function checkTargetSizes(
  accordion: WarAccordion,
  { minimum = 24, recommended = 44 } = {},
): WarAccordionTargetSize[] {
  return accordion.getItems().flatMap((item) => {
    const trigger = item.shadowRoot?.querySelector<HTMLElement>('[part=trigger]');
    if (!trigger) return [];
    const { width, height } = trigger.getBoundingClientRect();
    const smallest = Math.min(width, height);
    return [{
      value: item.value, width, height,
      level: smallest >= recommended ? 'ok' : smallest >= minimum ? 'warn' : 'fail',
    }];
  });
}

/**
 * Simulates a touch on a trigger. A swipe dispatches the touch events but no click,
 * exactly as browsers do, so it never toggles; a tap yields one click and one toggle.
 */
export async function simulateTouch(
  accordion: WarAccordion,
  value: string,
  to: WarAccordionPoint = { x: 0, y: 0 },
  from: WarAccordionPoint = { x: 0, y: 0 },
): Promise<WarAccordionGesture> {
  const trigger = triggerOf(accordion, value);
  const gesture = classifyPointerGesture(from, to);
  trigger?.dispatchEvent(new Event('touchstart', { bubbles: true }));
  trigger?.dispatchEvent(new Event('touchend', { bubbles: true }));
  if (gesture === 'tap') trigger?.click();
  await settleAll(accordion);
  return gesture;
}

export interface WarAccordionBenchOptions {
  items?: number;
  runs?: number;
  keepMounted?: boolean;
  host?: ParentNode;
}
export interface WarAccordionTiming { median: number; p95: number }
export interface WarAccordionBenchResult {
  items: number;
  keepMounted: boolean;
  render: WarAccordionTiming;
  toggle: WarAccordionTiming;
  expandAll: WarAccordionTiming;
  /** Item updates caused by toggling a single item. */
  rendersPerToggle: number;
  environment: { userAgent: string; hidden: boolean; cpu: number };
}

const timing = (samples: number[]): WarAccordionTiming => {
  const sorted = [...samples].sort((a, b) => a - b);
  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.ceil(q * sorted.length) - 1)] ?? 0;
  return { median: at(0.5), p95: at(0.95) };
};

/** Documented budgets in milliseconds, by item count. */
export const WAR_ACCORDION_BUDGETS: Readonly<Record<number, { render: number; toggle: number; expandAll: number }>> = {
  10: { render: 50, toggle: 20, expandAll: 50 },
  100: { render: 250, toggle: 30, expandAll: 250 },
  500: { render: 1000, toggle: 50, expandAll: 1000 },
  1000: { render: 2000, toggle: 80, expandAll: 2000 },
};

/** Measures render, toggle and expand-all latency in the current browser. */
export async function benchmarkAccordion(options: WarAccordionBenchOptions = {}): Promise<WarAccordionBenchResult> {
  const count = options.items ?? 100;
  const runs = Math.max(1, options.runs ?? 5);
  const renders: number[] = [];
  const toggles: number[] = [];
  const expands: number[] = [];
  let perToggle = 0;
  for (let run = 0; run < runs; run += 1) {
    const el = document.createElement('war-accordion-list') as unknown as WarAccordion;
    el.items = Array.from({ length: count }, (_, i) => ({ value: `i${i}`, header: `Item ${i}`, content: `Content ${i}` }));
    el.testMode = true;
    el.keepMounted = options.keepMounted ?? false;
    el.expandMode = 'multiple';
    const t0 = performance.now();
    ((options.host as Element | undefined) ?? document.body).append(el);
    await settleAll(el);
    renders.push(performance.now() - t0);
    const t1 = performance.now();
    el.open('i0');
    await settleAll(el);
    toggles.push(performance.now() - t1);
    let updates = 0;
    for (const item of el.getItems()) {
      const original = (item as unknown as { update: (c: unknown) => void }).update;
      (item as unknown as { update: (c: unknown) => void }).update = function (changed) {
        updates += 1;
        original.call(this, changed);
      };
    }
    el.open('i1');
    await settleAll(el);
    perToggle = updates;
    const t2 = performance.now();
    el.expandAll();
    await settleAll(el);
    expands.push(performance.now() - t2);
    el.remove();
  }
  return {
    items: count,
    keepMounted: options.keepMounted ?? false,
    render: timing(renders),
    toggle: timing(toggles),
    expandAll: timing(expands),
    rendersPerToggle: perToggle,
    environment: {
      userAgent: typeof navigator === 'undefined' ? '' : navigator.userAgent,
      hidden: typeof document !== 'undefined' && document.visibilityState === 'hidden',
      cpu: typeof navigator === 'undefined' ? 0 : navigator.hardwareConcurrency,
    },
  };
}

/** Fails (returns messages) when a metric exceeds its budget or regresses more than 10% against the baseline median. */
export function checkBenchmark(
  result: WarAccordionBenchResult,
  baseline?: Pick<WarAccordionBenchResult, 'render' | 'toggle' | 'expandAll'>,
  tolerance = 0.1,
): string[] {
  const failures: string[] = [];
  const budget = WAR_ACCORDION_BUDGETS[result.items];
  for (const metric of ['render', 'toggle', 'expandAll'] as const) {
    if (budget && result[metric].median > budget[metric])
      failures.push(`${metric} median ${result[metric].median.toFixed(1)}ms exceeds budget ${budget[metric]}ms`);
    if (baseline && result[metric].median > baseline[metric].median * (1 + tolerance))
      failures.push(`${metric} regressed more than ${tolerance * 100}% against baseline`);
  }
  if (result.environment.hidden) failures.push('warning: background tab, timings are unreliable');
  return failures;
}

export interface WarAccordionSelectorEntry {
  selector: string;
  kind: 'testid' | 'part' | 'attribute' | 'element';
  since: string;
  deprecated?: { since: string; replacement: string; removeIn: string };
}
/** Machine-readable public selector manifest (semver public API). */
export const WAR_ACCORDION_SELECTOR_MANIFEST: readonly WarAccordionSelectorEntry[] = [
  { selector: 'war-accordion-list', kind: 'element', since: '0.1.0' },
  { selector: 'war-accordion-item', kind: 'element', since: '0.1.0' },
  { selector: '[part="trigger"]', kind: 'part', since: '0.1.0' },
  { selector: '[part="header"]', kind: 'part', since: '0.1.0' },
  { selector: '[data-testid^="war-accordion"]', kind: 'testid', since: '0.2.0' },
  { selector: '[data-animating]', kind: 'attribute', since: '0.2.0' },
  { selector: '[data-instant]', kind: 'attribute', since: '0.2.0' },
  { selector: '[data-orientation]', kind: 'attribute', since: '0.2.0' },
  { selector: '.war-acc__btn', kind: 'part', since: '0.1.0', deprecated: { since: '0.2.0', replacement: '[part="trigger"]', removeIn: '1.0.0' } },
  { selector: '.war-acc__head', kind: 'part', since: '0.1.0', deprecated: { since: '0.2.0', replacement: '[part="header"]', removeIn: '1.0.0' } },
];

const versionParts = (v: string): number[] => v.split('.').map(Number);
const atLeast = (version: string, since: string): boolean => {
  const a = versionParts(version);
  const b = versionParts(since);
  for (let i = 0; i < 3; i += 1) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
};

export function manifestAt(version: string): WarAccordionSelectorEntry[] {
  return WAR_ACCORDION_SELECTOR_MANIFEST.filter((entry) => atLeast(version, entry.since));
}
export function diffManifests(from: string, to: string): { added: string[]; deprecated: string[] } {
  const before = new Set(manifestAt(from).map((e) => e.selector));
  return {
    added: manifestAt(to).filter((e) => !before.has(e.selector)).map((e) => e.selector),
    deprecated: manifestAt(to).filter((e) => e.deprecated && atLeast(to, e.deprecated.since) && !atLeast(from, e.deprecated.since)).map((e) => e.selector),
  };
}

export interface WarAccordionLintFinding {
  line: number;
  selector: string;
  kind: 'internal' | 'deprecated';
  suggestion?: string;
}
const internalClass = /['"`]([^'"`]*\.war-acc[a-z0-9_-]*[^'"`]*)['"`]/g;

/** Flags undocumented internal selectors and deprecated ones in test source (string selectors only). */
export function lintSelectors(source: string): WarAccordionLintFinding[] {
  const findings: WarAccordionLintFinding[] = [];
  source.split('\n').forEach((text, index) => {
    for (const match of text.matchAll(internalClass)) {
      for (const cls of match[1]!.match(/\.war-acc[a-z0-9_-]*/g) ?? []) {
        const entry = WAR_ACCORDION_SELECTOR_MANIFEST.find((e) => e.selector === cls);
        findings.push({
          line: index + 1,
          selector: cls,
          kind: entry?.deprecated ? 'deprecated' : 'internal',
          suggestion: entry?.deprecated?.replacement ?? '[data-testid^="war-accordion"]',
        });
      }
    }
  });
  return findings;
}

/** Rewrites deprecated selectors inside string literals only; consumer classes sharing the prefix are untouched. */
export function codemodSelectors(source: string): string {
  return source.replace(internalClass, (whole, inner: string) => {
    let out = inner;
    for (const entry of WAR_ACCORDION_SELECTOR_MANIFEST)
      if (entry.deprecated)
        out = out.replace(new RegExp(`${entry.selector.replace(/\./g, '\\.')}(?![a-z0-9_-])`, 'g'), entry.deprecated.replacement);
    return whole.replace(inner, out);
  });
}

export type WarConformanceCategory = 'state' | 'keyboard' | 'a11y' | 'selectors' | 'touch';
export interface WarConformanceCheck {
  id: string;
  category: WarConformanceCategory;
  rationale: string;
  hint: string;
  run(target: WarConformanceTarget): boolean | Promise<boolean>;
}
export interface WarConformanceTarget {
  root: Element;
  triggers: HTMLElement[];
}
export interface WarConformanceResult {
  id: string;
  category: WarConformanceCategory;
  rationale: string;
  status: 'pass' | 'fail' | 'skipped';
  hint?: string;
  reason?: string;
}
export interface WarConformanceReport {
  results: WarConformanceResult[];
  passed: number;
  failed: number;
  skipped: number;
}
export interface WarConformanceOptions {
  /** Check id to the reason it is skipped; an empty reason is rejected. */
  skip?: Record<string, string>;
  category?: WarConformanceCategory;
  /** Adapter for wrappers that use another trigger element. */
  triggerSelector?: string;
}

function deepAll(root: ParentNode, selector: string): HTMLElement[] {
  const found = [...root.querySelectorAll<HTMLElement>(selector)];
  const own = (root as Element).shadowRoot;
  if (own) found.push(...deepAll(own, selector));
  for (const host of root.querySelectorAll('*'))
    if (host.shadowRoot) found.push(...deepAll(host.shadowRoot, selector));
  return found;
}
const scopeOf = (el: HTMLElement): Document | ShadowRoot => el.getRootNode() as Document | ShadowRoot;
const isOpen = (t: HTMLElement): boolean => t.getAttribute('aria-expanded') === 'true';
const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 20));

export const WAR_CONFORMANCE_CHECKS: readonly WarConformanceCheck[] = [
  { id: 'a11y.aria-expanded', category: 'a11y', rationale: 'Screen readers announce the open state from aria-expanded.', hint: 'Set aria-expanded on every trigger.',
    run: (t) => t.triggers.length > 0 && t.triggers.every((x) => x.hasAttribute('aria-expanded')) },
  { id: 'a11y.aria-controls', category: 'a11y', rationale: 'aria-controls links the trigger to its panel.', hint: 'Give each trigger an aria-controls that points to its panel id.',
    run: (t) => t.triggers.every((x) => { const id = x.getAttribute('aria-controls'); return Boolean(id && scopeOf(x).getElementById(id)); }) },
  { id: 'a11y.trigger-name', category: 'a11y', rationale: 'Every control needs an accessible name.', hint: 'Add text or aria-label to the trigger.',
    run: (t) => t.triggers.every((x) => (x.getAttribute('aria-label') || x.textContent || '').trim().length > 0) },
  { id: 'a11y.heading', category: 'a11y', rationale: 'Headings let users navigate between sections.', hint: 'Wrap each trigger in a heading element or role=heading.',
    run: (t) => t.triggers.every((x) => x.closest('h1,h2,h3,h4,h5,h6,[role=heading]') !== null) },
  { id: 'state.click-toggles', category: 'state', rationale: 'Activating a trigger toggles its panel.', hint: 'Clicking the trigger must flip aria-expanded.',
    run: async (t) => { const x = t.triggers[0]; if (!x) return false; const before = isOpen(x); x.click(); await settle(); return isOpen(x) !== before; } },
  { id: 'keyboard.arrow-down', category: 'keyboard', rationale: 'ArrowDown moves focus to the next trigger (WAI-ARIA accordion pattern).', hint: 'Handle ArrowDown on triggers and move focus to the next trigger.',
    run: async (t) => { const [a, b] = t.triggers; if (!a || !b) return false; a.focus(); a.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true, cancelable: true })); await settle(); return scopeOf(b).activeElement === b; } },
  { id: 'selectors.testids', category: 'selectors', rationale: 'Stable test ids keep end-to-end suites working.', hint: 'Render data-testid on every trigger.',
    run: (t) => t.triggers.every((x) => x.hasAttribute('data-testid')) },
  { id: 'touch.target-size', category: 'touch', rationale: 'Touch targets of 24px or more satisfy WCAG 2.2.', hint: 'Make triggers at least 24x24 CSS px.',
    run: (t) => t.triggers.every((x) => { const r = x.getBoundingClientRect(); return (r.width === 0 && r.height === 0) || Math.min(r.width, r.height) >= 24; }) },
];

/** Runs the official checks on your own component. Skips need a reason and never count as passes. */
export async function runConformanceSuite(
  render: () => Element | Promise<Element>,
  options: WarConformanceOptions = {},
): Promise<WarConformanceReport> {
  for (const [id, reason] of Object.entries(options.skip ?? {}))
    if (!reason.trim()) throw new TypeError(`Skipping ${id} requires a reason`);
  const root = await render();
  document.body.append(root);
  const results: WarConformanceResult[] = [];
  try {
    await settle();
    const triggers = deepAll(root, options.triggerSelector ?? '[aria-expanded]');
    for (const check of WAR_CONFORMANCE_CHECKS) {
      if (options.category && check.category !== options.category) continue;
      const base = { id: check.id, category: check.category, rationale: check.rationale };
      const reason = options.skip?.[check.id];
      if (reason) { results.push({ ...base, status: 'skipped', reason }); continue; }
      const pass =
        triggers.length > 0 &&
        (await Promise.resolve(check.run({ root, triggers })).catch(() => false));
      results.push(pass ? { ...base, status: 'pass' } : { ...base, status: 'fail', hint: check.hint });
    }
  } finally {
    root.remove();
  }
  const count = (s: string) => results.filter((r) => r.status === s).length;
  return { results, passed: count('pass'), failed: count('fail'), skipped: count('skipped') };
}

export const conformanceReportJson = (report: WarConformanceReport): string => JSON.stringify(report, null, 2);
export function conformanceReportJunit(report: WarConformanceReport, name = 'war-accordion-conformance'): string {
  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const cases = report.results.map((r) => {
    const body = r.status === 'fail' ? `<failure message="${esc(r.hint ?? '')}"/>` : r.status === 'skipped' ? `<skipped message="${esc(r.reason ?? '')}"/>` : '';
    return `  <testcase classname="${r.category}" name="${r.id}">${body}</testcase>`;
  });
  return `<testsuite name="${name}" tests="${report.results.length}" failures="${report.failed}" skipped="${report.skipped}">\n${cases.join('\n')}\n</testsuite>`;
}
