import { afterEach, expect, expectTypeOf, it, vi } from 'vitest';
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
