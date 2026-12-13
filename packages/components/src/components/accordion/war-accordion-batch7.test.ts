import { afterEach, expect, it, vi } from 'vitest';
import './war-accordion.js';
import type { WarAccordion } from './war-accordion.js';
import { resetWarAccordionDefaults } from './war-accordion.js';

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
