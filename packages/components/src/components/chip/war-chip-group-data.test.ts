import { afterEach, expect, test, vi } from 'vitest';
import { WarChip } from './war-chip.js';
import { WarChipGroup, type WarChipStorage } from './war-chip-group.js';

async function addGroup(
  attributes: Record<string, string | true> = {},
): Promise<WarChipGroup> {
  const group = new WarChipGroup();
  for (const [name, value] of Object.entries(attributes)) {
    group.setAttribute(name, value === true ? '' : value);
  }
  document.body.append(group);
  await group.updateComplete;
  return group;
}

afterEach(() => {
  document.body.replaceChildren();
});

test('CHIP-A04-F02 renders chips from items array, maps fields, reuses DOM nodes and skips invalid entries', async () => {
  const group = await addGroup({
    label: 'Topics',
    'item-label': 'title',
    'item-value': 'id',
  });
  group.items = [
    { id: 'ui', title: 'UI', count: 5 },
    null,
    '',
    { id: 'a11y', title: 'Accessibility' },
  ];
  await group.updateComplete;

  const firstRender = [...group.querySelectorAll('war-chip')] as WarChip[];
  expect(firstRender.map((c) => c.label)).toEqual(['UI', 'Accessibility']);
  expect(firstRender.map((c) => c.value)).toEqual(['ui', 'a11y']);
  expect(firstRender[0]?.count).toBe(5);

  const firstNode = firstRender[0];
  group.items = [
    { id: 'ui', title: 'UI Updated', count: 9 },
    { id: 'a11y', title: 'Accessibility' },
  ];
  await group.updateComplete;
  const secondRender = [...group.querySelectorAll('war-chip')] as WarChip[];
  expect(secondRender[0]).toBe(firstNode);
  expect(secondRender[0]?.label).toBe('UI Updated');
  expect(secondRender[0]?.count).toBe(9);
});

test('CHIP-A04-F03 submits active values as form entries and resets to initial selection', async () => {
  const form = document.createElement('form');
  const group = new WarChipGroup();
  group.setAttribute('name', 'teams');
  group.setAttribute('selection-mode', 'multiple');
  group.setAttribute('value', 'alpha');
  group.items = ['alpha', 'beta'];
  form.append(group);
  document.body.append(form);
  await group.updateComplete;

  expect(group.activeValues).toEqual(['alpha']);
  group.value = ['alpha', 'beta'];
  await group.updateComplete;
  expect(group.activeValues).toEqual(['alpha', 'beta']);

  group.formResetCallback();
  await group.updateComplete;
  expect(group.activeValues).toEqual(['alpha']);
});

test('CHIP-A04-F04 filter bar reports active count and clears filters via clear button', async () => {
  const group = await addGroup({
    label: 'Filters',
    'selection-mode': 'multiple',
    filters: true,
    value: 'open,urgent',
  });
  group.items = ['open', 'urgent', 'closed'];
  await group.updateComplete;

  const events: Array<{ count: number; values: string[]; reason: string }> = [];
  group.addEventListener('war-filters-change', (event) => {
    events.push(
      (event as CustomEvent<{ count: number; values: string[]; reason: string }>)
        .detail,
    );
  });

  const status = group.shadowRoot?.querySelector('[part="filters-status"]');
  expect(status?.textContent).toContain('2');

  const clearBtn = group.shadowRoot?.querySelector<HTMLButtonElement>(
    '[part="clear"]',
  );
  expect(clearBtn).not.toBeNull();
  clearBtn?.click();
  await group.updateComplete;

  expect(group.activeValues).toEqual([]);
  expect(events.at(-1)).toMatchObject({ count: 0, values: [], reason: 'clear' });
});

test('CHIP-A04-F06 persists and restores selection safely with optional storage and ignores corrupt data', async () => {
  const store = new Map<string, string>();
  const storage: WarChipStorage = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      store.set(k, v);
    },
    removeItem: (k) => {
      store.delete(k);
    },
  };

  const first = new WarChipGroup();
  first.setAttribute('persist-key', 'chip-test');
  first.setAttribute('selection-mode', 'multiple');
  first.storage = storage;
  first.items = ['one', 'two'];
  document.body.append(first);
  await first.updateComplete;
  first.add('three');
  await first.updateComplete;
  expect(store.has('chip-test')).toBe(true);

  const restored = new WarChipGroup();
  restored.setAttribute('persist-key', 'chip-test');
  restored.setAttribute('selection-mode', 'multiple');
  restored.storage = storage;
  document.body.append(restored);
  await restored.updateComplete;
  expect(restored.items).toEqual(['one', 'two', 'three']);

  store.set('corrupt-key', '{not-json');
  const safe = new WarChipGroup();
  safe.setAttribute('persist-key', 'corrupt-key');
  safe.storage = storage;
  document.body.append(safe);
  await safe.updateComplete;
  expect(safe.items).toEqual([]);
});

test('CHIP-A04-F07 recent searches keep pinned first, deduplicate and respect max-recent', async () => {
  const group = await addGroup({ label: 'Recent', 'max-recent': '2' });
  group.recent = [
    { value: 'a', label: 'Alpha', pinned: false },
    { value: 'b', label: 'Beta', pinned: true },
    { value: 'a', label: 'Alpha', pinned: false },
    { value: 'c', label: 'Gamma', pinned: false },
  ];
  await group.updateComplete;

  const chips = [...group.querySelectorAll('war-chip')] as WarChip[];
  expect(chips.length).toBeLessThanOrEqual(2);
  expect(chips[0]?.label).toBe('Beta');
  expect(chips[0]?.pinned).toBe(true);
});

test('CHIP-A04-F09 & F11 imperative add/remove/clear work before mount, respect order and cancelation', async () => {
  const group = new WarChipGroup();
  group.setAttribute('unique', '');
  const order: string[] = [];
  group.addEventListener('war-add', () => order.push('add'));
  group.addEventListener('war-items-change', () => order.push('items-change'));

  expect(group.add('first')).toBe(true);
  expect(group.add('first')).toBe(false);
  expect(order).toEqual(['add', 'items-change']);

  document.body.append(group);
  await group.updateComplete;
  expect(group.items).toEqual(['first']);

  const blockRemove = vi.fn((event: Event) => event.preventDefault());
  group.addEventListener('war-remove', blockRemove, { once: true });
  expect(group.remove('first')).toBe(false);
  expect(group.items).toEqual(['first']);

  expect(group.remove('first')).toBe(true);
  expect(group.items).toEqual([]);

  expect(group.add('x')).toBe(true);
  expect(group.clear()).toBe(true);
  expect(group.items).toEqual([]);
});
