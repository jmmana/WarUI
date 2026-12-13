import { afterEach, expect, it } from 'vitest';
import '@warlockcode/warui';
import type { WarAccordion } from '@warlockcode/warui';
import { AccordionPlayground, TIMELINE_CAP } from './accordion-playground.js';

afterEach(() => document.body.replaceChildren());

async function mount(): Promise<WarAccordion> {
  const el = document.createElement(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  el.expandMode = 'multiple';
  el.items = ['a', 'b', 'c'].map((value) => ({
    value,
    header: value,
    content: value,
  }));
  document.body.append(el);
  await el.updateComplete;
  await Promise.all(el.getItems().map((item) => item.updateComplete));
  return el;
}

it('ACCO-A10-F21 runs methods, filters and caps events, exports and resets', async () => {
  const el = await mount();
  const playground = new AccordionPlayground(el);
  expect(await playground.run('open', '')).toBe('Expected one item value.');
  expect(playground.calls).toEqual([]);
  expect(await playground.run('open', 'a')).toContain('opened');
  await playground.run('toggle', 'b');
  expect(playground.state()).toContain('"expanded":["a","b"]');
  expect(
    playground.entries.some((entry) => entry.event === 'item-expand'),
  ).toBe(true);
  playground.filters.delete('before-expand');
  expect(
    playground.visible().every((entry) => entry.event !== 'before-expand'),
  ).toBe(true);
  playground.paused = true;
  const recorded = playground.entries.length;
  await playground.run('open', 'c');
  expect(playground.entries).toHaveLength(recorded);
  expect(playground.state()).toContain('"c"');
  playground.paused = false;
  expect(playground.snippet()).toContain('await accordion.open("a");');
  playground.reset();
  expect(playground.entries).toHaveLength(0);
  expect(el.getExpanded()).toEqual([]);
  for (let i = 0; i < TIMELINE_CAP + 20; i++) el.refresh();
  expect(playground.entries.length).toBe(TIMELINE_CAP);
});
