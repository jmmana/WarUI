import { afterEach, expect, test } from 'vitest';
import { WarCollapseGroup } from './war-collapse-group.js';
import type { WarCollapse } from './war-collapse.js';

const items = [
  { key: 'first', label: 'First', content: 'Résumé information' },
  { key: 'second', label: 'Second', content: 'Billing information' },
  { key: 'last', label: 'Last', content: 'Support' },
];
async function mount(init: Partial<WarCollapseGroup> = {}) {
  const group = Object.assign(new WarCollapseGroup(), { items }, init);
  document.body.append(group);
  await group.updateComplete;
  await group.updateComplete;
  return group;
}
afterEach(() => document.body.replaceChildren());

test('COLL-A03-F01 keeps one selected item', async () => {
  const group = await mount();
  expect(group.value).toEqual(['first']);
  group.value = ['second', 'last'];
  await group.updateComplete;
  expect(group.value).toHaveLength(1);
});

test('COLL-A03-F02 caps multiple-open mode', async () => {
  const group = await mount({ mode: 'multiple', maxOpen: 2 });
  group.expandAll();
  expect(group.value).toEqual(['first', 'second']);
});

test('COLL-A03-F03 allows clearing the last panel only when configured', async () => {
  const group = await mount();
  group.collapseAll();
  expect(group.value).toEqual(['first']);
  group.collapsible = true;
  await group.updateComplete;
  group.collapseAll();
  expect(group.value).toEqual([]);
});

test('COLL-A03-F04 expands and collapses available panels', async () => {
  const group = await mount({
    mode: 'multiple',
    collapsible: true,
    items: [{ ...items[0]!, disabled: true }, items[1]!],
  });
  group.expandAll();
  expect(group.value).toEqual(['second']);
  group.collapseAll();
  expect(group.value).toEqual([]);
});

test('COLL-A03-F05 keeps nested groups independent', async () => {
  const outer = await mount();
  const inner = new WarCollapseGroup();
  inner.items = items;
  inner.collapsible = true;
  outer.shadowRoot?.querySelector('war-collapse')?.append(inner);
  await inner.updateComplete;
  inner.value = ['last'];
  await inner.updateComplete;
  expect(inner.value).toEqual(['last']);
  expect(outer.value).toEqual(['first']);
});

test('COLL-A03-F06 reflects supported variations and normalizes unknown values', async () => {
  const group = await mount({ variant: 'card' });
  expect(group.getAttribute('variant')).toBe('card');
  group.setAttribute('variant', 'unknown');
  await group.updateComplete;
  expect(group.variant).toBe('separated');
});

test('COLL-A03-F07 exposes ghost styling without disabling triggers', async () => {
  const group = await mount({ ghost: true });
  expect(group.hasAttribute('ghost')).toBe(true);
  expect(group.shadowRoot?.querySelector('war-collapse')?.disabled).toBe(false);
});

test('COLL-A03-F08 reuses keyed panels when labels change', async () => {
  const group = await mount();
  const prior = group.shadowRoot?.querySelector<WarCollapse>(
    'war-collapse[data-key=first]',
  );
  group.items = [{ ...items[0]!, label: 'Changed' }];
  await group.updateComplete;
  const next = group.shadowRoot?.querySelector<WarCollapse>(
    'war-collapse[data-key=first]',
  );
  expect(next).toBe(prior);
  expect(next?.label).toBe('Changed');
});

test('COLL-A03-F09 reorders keyed rows and ignores missing keys', async () => {
  const group = await mount({ reorderable: true });
  expect(group.movePanel('first', 'last')).toBe(true);
  await group.updateComplete;
  expect(group.items.map((item) => item.key)).toEqual([
    'second',
    'last',
    'first',
  ]);
  expect(group.movePanel('first', 'missing')).toBe(false);
});

test('COLL-A03-F10 removes an item and retains other keyed panels', async () => {
  const group = await mount({ removable: true });
  expect(await group.removePanel('missing')).toBe(false);
  expect(await group.removePanel('second')).toBe(true);
  expect(
    group.shadowRoot?.querySelector<WarCollapse>(
      'war-collapse[data-key=second]',
    ),
  ).toBeNull();
  expect(group.value).toEqual(['first']);
});

test('COLL-A03-F11 matches accented text and highlights matching content', async () => {
  const group = await mount({ searchable: true, search: 'resume' });
  expect(group.shadowRoot?.querySelector('mark')?.textContent).toBe('Résumé');
  expect(
    group.shadowRoot?.querySelector<WarCollapse>(
      'war-collapse[data-key=second]',
    )?.hidden,
  ).toBe(true);
});

test('COLL-A03-F12 advances and resets sequential steps', async () => {
  const group = await mount({ steps: true });
  expect(group.value).toEqual(['first']);
  expect(group.next()).toBe(true);
  expect(group.value).toEqual(['second']);
  group.resetSteps();
  expect(group.value).toEqual(['first']);
});
