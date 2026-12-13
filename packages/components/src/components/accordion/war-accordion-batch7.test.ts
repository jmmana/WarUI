import { afterEach, expect, expectTypeOf, it, vi } from 'vitest';
import { html } from 'lit';
import { render } from '@lit-labs/ssr';
import { defineWarAccordion } from './accordion-types.js';
import './war-accordion.js';
import type { WarAccordion } from './war-accordion.js';
import {
  resetWarAccordionDefaults,
  setWarAccordionDefaults,
} from './war-accordion.js';

async function settle(el: WarAccordion): Promise<void> {
  await el.updateComplete;
  await Promise.all(el.getItems().map((item) => item.updateComplete));
  await el.updateComplete;
}
async function mount(extra: Partial<WarAccordion> = {}): Promise<WarAccordion> {
  const el = document.createElement(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  el.items = ['intro', 'billing', 'review'].map((value) => ({
    value,
    header: value,
    content: value,
  }));
  Object.assign(el, extra);
  document.body.append(el);
  await settle(el);
  return el;
}
const click = (el: WarAccordion, index: number) =>
  el
    .getItems()
    [index]!.shadowRoot!.querySelector<HTMLButtonElement>(
      'button[part=trigger]',
    )!
    .click();

afterEach(() => {
  document.body.replaceChildren();
  resetWarAccordionDefaults();
  vi.restoreAllMocks();
});

it('ACCO-A11-F03 controlled mode follows value, uncontrolled self-manages', async () => {
  const controlled = await mount({ value: 'intro' });
  const metas: Array<Record<string, unknown>> = [];
  controlled.on('value-change', (e) => metas.push(e.detail));
  click(controlled, 1);
  await settle(controlled);
  expect(metas[0]).toMatchObject({
    value: 'billing',
    previousValue: 'intro',
    source: 'user',
  });
  expect(controlled.isExpanded('billing')).toBe(false);
  controlled.value = 'billing';
  await settle(controlled);
  expect(controlled.isExpanded('billing')).toBe(true);
  const uncontrolled = await mount({ defaultValue: 'review' });
  expect(uncontrolled.isExpanded('review')).toBe(true);
  click(uncontrolled, 0);
  await settle(uncontrolled);
  expect(uncontrolled.isExpanded('intro')).toBe(true);
  expect(uncontrolled.isExpanded('review')).toBe(false);
});

it('ACCO-A11-F04 disabledItems named model disables items and v-model style value sync works', async () => {
  const el = await mount({
    expandMode: 'multiple',
    value: ['intro'],
    disabledItems: ['billing'],
  });
  const models: unknown[] = [];
  el.on('value-change', (e) => {
    models.push(e.detail.value);
    el.value = e.detail.value;
  });
  expect(el.getItems()[1]!.disabled).toBe(true);
  click(el, 1);
  await settle(el);
  expect(models).toEqual([]);
  click(el, 2);
  await settle(el);
  expect(models).toEqual([['intro', 'review']]);
  expect(el.isExpanded('review')).toBe(true);
  el.disabledItems = [];
  await settle(el);
  expect(el.getItems()[1]!.disabled).toBe(false);
  el.value = ['review'];
  await settle(el);
  expect(el.isExpanded('intro')).toBe(false);
});

it('ACCO-A11-F05 global defaults configure every new instance and a signal-like value binding stays in sync', async () => {
  setWarAccordionDefaults({ collapsible: false, expandMode: 'multiple' });
  const el = await mount({ defaultValue: 'intro' });
  expect(el.collapsible).toBe(false);
  expect(el.expandMode).toBe('multiple');
  expect(el.close('intro').status).toBe('blocked');
  const signal = { current: ['intro'] as string[] };
  el.on('value-change', (e) => {
    signal.current = e.detail.value as string[];
    el.value = signal.current;
  });
  el.value = ['intro'];
  click(el, 1);
  await settle(el);
  expect(signal.current).toEqual(['intro', 'billing']);
  signal.current = ['review'];
  el.value = signal.current;
  await settle(el);
  expect(el.isExpanded('review') && !el.isExpanded('intro')).toBe(true);
  resetWarAccordionDefaults();
  expect((await mount()).collapsible).toBe(true);
});

it('ACCO-A11-F06 bind-style two-way value with next/previous steps and source reporting', async () => {
  const el = await mount({ value: 'intro' });
  const steps = ['intro', 'billing', 'review'];
  const sources: string[] = [];
  let bound: string | string[] | null = 'intro';
  el.on('value-change', (e) => {
    sources.push(e.detail.source);
    bound = e.detail.value;
    el.value = bound;
  });
  const next = () => {
    el.value =
      steps[Math.min(steps.length - 1, steps.indexOf(String(bound)) + 1)]!;
    bound = el.value;
  };
  next();
  await settle(el);
  expect(el.isExpanded('billing') && !el.isExpanded('intro')).toBe(true);
  click(el, 2);
  await settle(el);
  expect(bound).toBe('review');
  expect(sources).toEqual(['user']);
  el.collapsible = false;
  expect(el.close('review').status).toBe('blocked');
});

it('ACCO-A11-F20 property value works for arrays while the attribute serialises to a string', async () => {
  const el = document.createElement(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  el.expandMode = 'multiple';
  el.items = ['a', 'b', 'c'].map((value) => ({
    value,
    header: value,
    content: value,
  }));
  (el as unknown as { value: string[] }).value = ['a', 'c'];
  document.body.append(el);
  await settle(el);
  expect(el.isExpanded('a') && el.isExpanded('c')).toBe(true);
  el.setAttribute('value', 'a,b');
  await settle(el);
  expect(el.value).toEqual(['a', 'b']);
  const events: unknown[] = [];
  el.addEventListener('war-value-change', (event) => events.push(event));
  el.expand('c');
  const event = events[0] as CustomEvent<{ value: string[] }>;
  expect(event.bubbles && event.composed).toBe(true);
  expect(event.detail.value).toEqual(['a', 'b', 'c']);
  const host = document.createElement('div');
  host.attachShadow({ mode: 'open' });
  const seen: string[] = [];
  document.body.append(host);
  host.shadowRoot!.append(el);
  host.addEventListener('war-value-change', () => seen.push('crossed'));
  el.value = ['a'];
  el.collapse('a');
  expect(seen).toEqual(['crossed']);
});

it('ACCO-A11-F21 narrows value types by mode and restricts item values', () => {
  const single = defineWarAccordion({
    mode: 'single',
    items: [
      { value: 'intro', header: 'Intro' },
      { value: 'billing', header: 'Billing' },
    ],
    onValueChange: (value) => {
      expectTypeOf(value).toEqualTypeOf<'intro' | 'billing' | null>();
    },
  });
  const multiple = defineWarAccordion({
    mode: 'multiple',
    items: [{ value: 'a', header: 'A' }],
    value: ['a'],
    onValueChange: (value) => {
      expectTypeOf(value).toEqualTypeOf<'a'[]>();
    },
  });
  // prettier-ignore
  // @ts-expect-error typo: value must be one of the item values
  defineWarAccordion({ mode: 'single', items: [{ value: 'a', header: 'A' }], value: 'typo' });
  // prettier-ignore
  // @ts-expect-error multiple mode expects an array
  defineWarAccordion({ mode: 'multiple', items: [{ value: 'a', header: 'A' }], value: 'a' });
  single.onValueChange?.('intro');
  multiple.onValueChange?.(['a']);
  expect(single.mode).toBe('single');
});

it('ACCO-A11-F09 prop getters compose user props, support keyboard and audit missing triggers', async () => {
  const { createAccordionCore } = await import('./accordion-core.js');
  const { createAccordionHeadless } = await import('./accordion-headless.js');
  const { setDevMode } = await import('../../base/dev-warn.js');
  const core = createAccordionCore({ mode: 'multiple' });
  const headless = createAccordionHeadless(core, { idPrefix: 't' });
  const root = document.createElement('div');
  root.setAttribute('data-war-root', '');
  const clicks: string[] = [];
  const buttons = ['a', 'b'].map((id) => {
    headless.getItemProps(id);
    const props = headless.getTriggerProps(id, {
      className: 'mine',
      onClick: () => clicks.push(id),
    });
    expect(props.className).toBe('war-accordion-trigger mine');
    const button = document.createElement('button');
    button.setAttribute('data-war-trigger', id);
    button.addEventListener('click', props.onClick);
    button.addEventListener('keydown', props.onKeyDown);
    root.append(button);
    return button;
  });
  document.body.append(root);
  buttons[0]!.click();
  expect(clicks).toEqual(['a']);
  expect(headless.state.isExpanded('a')).toBe(true);
  expect(headless.getPanelProps('a').hidden).toBe(false);
  expect(headless.getTriggerProps('a')['aria-expanded']).toBe(true);
  buttons[0]!.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
  );
  expect(document.activeElement).toBe(buttons[1]);
  headless.getItemProps('c');
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  expect(headless.audit(root)).toEqual(['c']);
  expect(warn).toHaveBeenCalled();
  setDevMode(false);
});

it('ACCO-A11-F10 passes expanded, disabled and itemValue to header and indicator renderers', async () => {
  const el = await mount({
    renderHeader: ({ expanded, itemValue }) =>
      `${itemValue}: ${expanded ? 'Show less' : 'Show more'}`,
    renderIndicator: ({ disabled }) => (disabled ? 'x' : 'v'),
    disabledItems: ['review'],
  });
  const label = (i: number) =>
    el
      .getItems()
      [i]!.shadowRoot!.querySelector('slot[name=title]')!
      .textContent.trim();
  expect(label(0)).toBe('intro: Show more');
  el.open('intro');
  await settle(el);
  expect(label(0)).toBe('intro: Show less');
  const indicator = (i: number) =>
    el
      .getItems()
      [i]!.shadowRoot!.querySelector('slot[name=indicator]')!
      .textContent.trim();
  expect(indicator(0)).toBe('v');
  expect(indicator(2)).toBe('x');
  const fallback = await mount();
  expect(
    fallback.getItems()[0]!.shadowRoot!.querySelector('.title')!.textContent,
  ).toBe('intro');
});

it('ACCO-A11-F13 derives dirty, touched and invalid section status without a form library', async () => {
  const { bindFormSection } = await import('./accordion-form-status.js');
  const el = document.createElement(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  el.innerHTML = ['profile', 'billing']
    .map(
      (n) =>
        `<war-accordion-item value="${n}" header="${n}"><div slot="panel"><input name="${n}" value="start" required></div></war-accordion-item>`,
    )
    .join('');
  document.body.append(el);
  await settle(el);
  const seen: string[] = [];
  const binding = bindFormSection(el, (id, status) =>
    seen.push(`${id}:${String(status.dirty)}`),
  );
  const [profile, billing] = el.getItems();
  const input = profile!.querySelector('input')!;
  input.value = 'changed';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  expect(profile!.hasAttribute('data-dirty')).toBe(true);
  expect(billing!.hasAttribute('data-dirty')).toBe(false);
  expect(seen.at(-1)).toBe('profile:true');
  input.value = '';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  expect(binding.status('profile')).toMatchObject({
    dirty: true,
    invalid: true,
    errorCount: 1,
  });
  expect(profile!.errorCount).toBe(0);
  binding.markAllTouched();
  expect(profile!.errorCount).toBe(1);
  expect(billing!.hasAttribute('data-touched')).toBe(true);
  binding.reset();
  expect(input.value).toBe('start');
  expect(profile!.hasAttribute('data-dirty')).toBe(false);
  expect(profile!.errorCount).toBe(0);
  binding.destroy();
  input.value = 'x';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  expect(profile!.hasAttribute('data-dirty')).toBe(false);
});

it('ACCO-A11-F15 syncs ?open= through a router adapter, preserves params and falls back for invalid values', async () => {
  const { syncAccordionWithRoute } = await import('./accordion-router.js');
  let search = '?tab=2&open=billing';
  const listeners = new Set<() => void>();
  const navigations: string[] = [];
  const router = {
    getSearch: () => search,
    navigate: (next: string, mode: 'push' | 'replace') => {
      navigations.push(`${mode}${next}`);
      search = next;
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  const el = await mount({ expandMode: 'multiple' });
  const stop = syncAccordionWithRoute(el, router, {
    navigateMode: 'push',
    defaultValue: ['intro'],
  });
  expect(el.getExpanded()).toEqual(['billing']);
  el.open('review');
  expect(navigations.at(-1)).toBe('push?tab=2&open=billing%2Creview');
  search = '?open=nope';
  listeners.forEach((l) => l());
  expect(el.getExpanded()).toEqual(['intro']);
  search = '?open=review';
  listeners.forEach((l) => l());
  expect(el.getExpanded()).toEqual(['review']);
  stop();
  el.open('intro');
  expect(navigations).toHaveLength(1);
  expect(listeners.size).toBe(0);
});

it('ACCO-A11-F08 compound parts work at any wrapper depth and warn when used outside the root', async () => {
  const { setDevMode } = await import('../../base/dev-warn.js');
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  for (const depth of [0, 1, 3]) {
    const el = document.createElement(
      'war-accordion-list',
    ) as unknown as WarAccordion;
    const open = '<div class="card">'.repeat(depth);
    const close = '</div>'.repeat(depth);
    el.innerHTML = `${open}<war-accordion-item value="x" header="X"><p slot="panel">x</p></war-accordion-item>${close}${open}<war-accordion-item value="y" header="Y"><p slot="panel">y</p></war-accordion-item>${close}`;
    document.body.append(el);
    await settle(el);
    expect(el.getItems().map((i) => i.value)).toEqual(['x', 'y']);
    el.open('y');
    expect(el.getExpanded()).toEqual(['y']);
    el.open('x');
    expect(el.getExpanded()).toEqual(['x']);
  }
  const mine = () =>
    warn.mock.calls.some((call) =>
      String(call[0]).includes('inside war-accordion-list'),
    );
  expect(mine()).toBe(false);
  const orphan = document.createElement('war-accordion-item');
  document.body.append(orphan);
  expect(
    warn.mock.calls.some((call) =>
      String(call[0]).includes('inside war-accordion-list'),
    ),
  ).toBe(true);
  setDevMode(false);
});

it('ACCO-A11-F16 server HTML carries aria state and hidden, and initial paint has no animation', async () => {
  const output = [
    ...render(
      html`<war-accordion-list
        .items=${[
          { value: 'open', header: 'Open', content: 'x' },
          { value: 'shut', header: 'Shut', content: 'y' },
        ]}
        .defaultExpanded=${['open']}
      ></war-accordion-list>`,
    ),
  ]
    .map((chunk) => (typeof chunk === 'string' ? chunk : ''))
    .join('');
  expect(output).toContain('aria-expanded="true"');
  expect(output).toContain('aria-expanded="false"');
  expect(output).toContain('aria-controls=');
  expect(output).toMatch(/hidden/);
  const el = await mount({ defaultValue: 'intro' });
  const open = el.getItems()[0]!;
  expect(open.hasAttribute('data-no-animation')).toBe(true);
  await new Promise((r) => setTimeout(r, 60));
  expect(open.hasAttribute('data-no-animation')).toBe(false);
  const animated = await mount({ disableInitialAnimation: false });
  expect(animated.getItems()[0]!.hasAttribute('data-no-animation')).toBe(false);
});

it('ACCO-A11-F07 data-driven and markup accordions share identical ARIA snapshots', async () => {
  const { snapshotAccordionAria, diffAccordionAria } =
    await import('./accordion-snapshot.js');
  const data = await mount({
    expandMode: 'multiple',
    defaultExpanded: ['billing'],
    disabledItems: ['review'],
  });
  const markup = document.createElement(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  markup.expandMode = 'multiple';
  markup.defaultExpanded = ['billing'];
  markup.innerHTML = ['intro', 'billing', 'review']
    .map(
      (n) =>
        `<war-accordion-item value="${n}" header="${n}" ${n === 'review' ? 'disabled' : ''}><p slot="panel">${n}</p></war-accordion-item>`,
    )
    .join('');
  document.body.append(markup);
  await settle(markup);
  expect(
    diffAccordionAria(
      snapshotAccordionAria(data),
      snapshotAccordionAria(markup),
    ),
  ).toEqual([]);
  markup.open('intro');
  await settle(markup);
  expect(
    diffAccordionAria(
      snapshotAccordionAria(data),
      snapshotAccordionAria(markup),
    ),
  ).toEqual([
    'intro.expanded: false vs true',
    'intro.panelHidden: true vs false',
  ]);
});

const testIdsOf = (el: WarAccordion): string[] => {
  const ids: string[] = [];
  if (el.hasAttribute('data-testid')) ids.push(el.getAttribute('data-testid')!);
  for (const item of el.getItems()) {
    if (item.hasAttribute('data-testid'))
      ids.push(item.getAttribute('data-testid')!);
    ids.push(
      ...[...item.shadowRoot!.querySelectorAll('[data-testid]')].map((n) =>
        n.getAttribute('data-testid')!,
      ),
    );
  }
  return ids;
};

it('ACCO-A12-F01 emits one value-based test ID per part and none when turned off', async () => {
  const el = await mount({ testIds: 'always' });
  await settle(el);
  const ids = testIdsOf(el);
  expect(ids).toContain('war-accordion');
  expect(ids).toContain('war-accordion-item-billing');
  expect(ids).toContain('war-accordion-header-billing');
  expect(ids).toContain('war-accordion-trigger-billing');
  expect(ids).toContain('war-accordion-panel-billing');
  expect(new Set(ids).size).toBe(ids.length);
  el.items = [...el.items!].reverse();
  await settle(el);
  expect(testIdsOf(el).sort()).toEqual(ids.sort());
  el.testIds = 'never';
  await settle(el);
  expect(testIdsOf(el)).toEqual([]);
});

it('ACCO-A12-F02 applies prefix and per-item override and warns on collisions', async () => {
  const { setDevMode } = await import('../../base/dev-warn.js');
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const first = await mount({ testIds: 'always' });
  const second = await mount({ testIds: 'always' });
  expect(
    warn.mock.calls.some((call) =>
      String(call[0]).includes('Test ID collision'),
    ),
  ).toBe(true);
  second.testIdPrefix = 'faq';
  second.getItems()[0]!.testId = 'first';
  await settle(second);
  await settle(second);
  const ids = testIdsOf(second);
  expect(ids).toContain('faq');
  expect(ids).toContain('faq-trigger-first');
  expect(ids).toContain('faq-panel-first');
  expect(ids).toContain('faq-item-billing');
  expect(testIdsOf(first)).toContain('war-accordion-item-intro');
  setDevMode(false);
});

it('ACCO-A12-F03 mirrors data-state, data-disabled and data-orientation on every part', async () => {
  const el = await mount({
    disabledItems: ['review'],
    orientation: 'horizontal',
  });
  const [first, , third] = el.getItems();
  const parts = (item: HTMLElement) =>
    ['[part=trigger]', '.panel'].map((s) => item.shadowRoot!.querySelector(s)!);
  expect(first!.getAttribute('data-state')).toBe('closed');
  el.open('intro');
  await settle(el);
  expect(first!.getAttribute('data-state')).toBe('open');
  for (const part of parts(first!)) {
    expect(part.getAttribute('data-state')).toBe('open');
    expect(part.getAttribute('data-orientation')).toBe('horizontal');
    expect(part.hasAttribute('data-disabled')).toBe(false);
  }
  expect(third!.hasAttribute('data-disabled')).toBe(true);
  expect(parts(third!)[0]!.hasAttribute('data-disabled')).toBe(true);
  el.open('billing');
  await settle(el);
  expect(first!.getAttribute('data-state')).toBe('closed');
  expect(parts(first!)[0]!.getAttribute('aria-expanded')).toBe('false');
});

it('ACCO-A12-F04 idSeed yields identical, unique and resolvable ids', async () => {
  const idsOf = (el: WarAccordion) =>
    el
      .getItems()
      .flatMap((item) =>
        [...item.shadowRoot!.querySelectorAll('[id]')].map((n) => n.id),
      );
  const a = await mount({ idSeed: 'faq' });
  const b = await mount({ idSeed: 'faq' });
  const c = await mount({ idSeed: 'other' });
  expect(idsOf(a)).toEqual(idsOf(b));
  expect(idsOf(a).some((id) => idsOf(c).includes(id))).toBe(false);
  for (const item of a.getItems()) {
    const trigger = item.shadowRoot!.querySelector('[part=trigger]')!;
    expect(
      item.shadowRoot!.getElementById(trigger.getAttribute('aria-controls')!),
    ).not.toBeNull();
    const panel = item.shadowRoot!.querySelector('.panel')!;
    expect(
      item.shadowRoot!.getElementById(panel.getAttribute('aria-labelledby')!),
    ).not.toBeNull();
  }
});

it('ACCO-A12-F10 component setting beats provider, which beats environment detection', async () => {
  const { setWarTestIds } = await import('./accordion-testids.js');
  const on = async (props: Partial<WarAccordion>) =>
    (await mountTid(props)).hasAttribute('data-testid');
  const mountTid = async (props: Partial<WarAccordion>) => {
    const el = await mount(props);
    await settle(el);
    return el;
  };
  expect(await on({ testIdsEnvironment: 'production' })).toBe(false);
  expect(await on({ testIdsEnvironment: 'test' })).toBe(true);
  expect(
    await on({ testIds: 'always', testIdsEnvironment: 'production' }),
  ).toBe(true);
  expect(await on({ testIds: 'never', testIdsEnvironment: 'test' })).toBe(
    false,
  );
  setWarTestIds('always');
  expect(await on({ testIdsEnvironment: 'production' })).toBe(true);
  expect(await on({ testIds: 'never' })).toBe(false);
  setWarTestIds('never');
  expect(await on({ testIdsEnvironment: 'development' })).toBe(false);
  setWarTestIds('auto');
  const el = await mountTid({ testIds: 'never' });
  expect(el.getItems()[0]!.getAttribute('data-state')).toBe('closed');
});

it('ACCO-A12-F06 queries resolve by accessible name or test id and list available names on failure', async () => {
  const t = await import('./accordion-testing.js');
  const el = await mount({ testIds: 'always' });
  await settle(el);
  expect(t.getAccordionItem(document.body, 'billing').value).toBe('billing');
  expect(
    t.getAccordionItem(document.body, 'war-accordion-item-review').value,
  ).toBe('review');
  expect(t.queryAccordionItem(document.body, 'nope')).toBeNull();
  expect(() => t.getAccordionItem(document.body, 'nope')).toThrow(
    /Available items: "intro", "billing", "review"/,
  );
  expect(
    t.getAccordionTrigger(document.body, 'intro').getAttribute('aria-expanded'),
  ).toBe('false');
  expect(
    t.getAccordionPanel(document.body, 'intro').hasAttribute('hidden'),
  ).toBe(true);
  const scoped = t.within(el);
  expect(scoped.getItem('review').value).toBe('review');
  const late = t.findAccordionItem(el, 'late', { timeout: 500 });
  setTimeout(
    () =>
      (el.items = [
        ...el.items!,
        { value: 'late', header: 'late', content: 'x' },
      ]),
    40,
  );
  expect((await late).value).toBe('late');
  await expect(
    t.findAccordionItem(el, 'never', { timeout: 60 }),
  ).rejects.toThrow(/Available items/);
});

it('ACCO-A12-F07 interaction helpers dispatch real events and matchers report clear diffs', async () => {
  const t = await import('./accordion-testing.js');
  const el = await mount({ expandMode: 'multiple', disabledItems: ['review'] });
  const toggles: string[] = [];
  el.on('item-toggle', (e) => toggles.push(e.detail.itemId));
  await t.expandItem(el, 'intro');
  await t.expandItem(el, 'intro');
  expect(toggles).toEqual(['intro']);
  await t.expandItem(el, 'billing', { via: 'keyboard' });
  await settle(el);
  expect(t.toHaveExpandedItems(el, ['intro', 'billing']).pass).toBe(true);
  const miss = t.toHaveExpandedItems(el, ['billing']);
  expect(miss.pass).toBe(false);
  expect(miss.message()).toBe('expected [billing] but got [intro, billing]');
  await t.collapseItem(el, 'intro', { via: 'touch' });
  expect(t.toBeCollapsed(el.getItems()[0]!).pass).toBe(true);
  await expect(t.expandItem(el, 'review')).rejects.toThrow(/disabled/);
  t.focusTrigger(el, 'intro');
  expect(
    el.getItems()[0]!.shadowRoot!.activeElement?.getAttribute('part'),
  ).toBe('trigger');
  await t.toggleItem(el, 'billing');
  expect(t.toBeExpanded(el.getItems()[1]!).pass).toBe(false);
});

it('ACCO-A12-F08 sets data-animating only during transitions, fires end events once and waitForAccordionIdle settles', async () => {
  const t = await import('./accordion-testing.js');
  const el = await mount({ testMode: true });
  const ends: string[] = [];
  el.on('expand-end', (e) => ends.push(`expand:${e.detail.value}`));
  el.on('collapse-end', (e) => ends.push(`collapse:${e.detail.value}`));
  const item = el.getItems()[0]!;
  expect(item.hasAttribute('data-animating')).toBe(false);
  el.open('intro');
  await item.updateComplete;
  expect(item.hasAttribute('data-instant')).toBe(true);
  await t.waitForAccordionIdle(el);
  await new Promise((r) => setTimeout(r, 30));
  expect(item.hasAttribute('data-animating')).toBe(false);
  expect(ends).toEqual(['expand:intro']);
  el.close('intro');
  await t.waitForAccordionIdle(el);
  await new Promise((r) => setTimeout(r, 30));
  expect(ends).toEqual(['expand:intro', 'collapse:intro']);
  await expect(
    t.waitForAccordionIdle(el, { timeout: 0 }),
  ).resolves.toBeUndefined();
});
