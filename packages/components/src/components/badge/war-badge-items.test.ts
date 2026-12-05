import { afterEach, expect, test } from 'vitest';
import { WarBadge, type WarBadgeItem } from './war-badge.js';

async function add(items: unknown): Promise<WarBadge> {
  const badge = new WarBadge();
  (badge as unknown as { items: unknown }).items = items;
  document.body.append(badge);
  await badge.updateComplete;
  return badge;
}

function nodes(badge: WarBadge): HTMLElement[] {
  return [
    ...(badge.shadowRoot?.querySelectorAll('[part="item"]') ?? []),
  ] as HTMLElement[];
}

afterEach(() => {
  document.body.replaceChildren();
});

test('BADG-A04-F09: renders one item per entry', async () => {
  const badge = await add([{ text: 'New' }, { value: 4 }, { text: 'Beta' }]);
  expect(nodes(badge).map((n) => n.textContent?.trim())).toEqual([
    'New',
    '4',
    'Beta',
  ]);
  expect(badge.shadowRoot?.querySelector('[role="list"]')).not.toBeNull();
});

test('BADG-A04-F09: updates reflect the new array and reuse keyed nodes', async () => {
  const items: WarBadgeItem[] = [
    { key: 'a', text: 'A' },
    { key: 'b', text: 'B' },
  ];
  const badge = await add(items);
  const first = nodes(badge)[0];
  badge.items = [{ key: 'c', text: 'C' }, ...items];
  await badge.updateComplete;
  const after = nodes(badge);
  expect(after.map((n) => n.dataset.key)).toEqual(['c', 'a', 'b']);
  expect(after[1]).toBe(first);
});

test('BADG-A04-F09: invalid entries are skipped safely', async () => {
  const badge = await add([
    null,
    3,
    'x',
    { text: 'ok' },
    { text: 'bad', variant: '<x>' },
  ]);
  expect(nodes(badge).map((n) => n.textContent?.trim())).toEqual(['ok', 'bad']);
  expect(nodes(badge)[1]?.dataset.variant).toBe('neutral');
  expect(badge.itemStates).toHaveLength(2);
});

test('BADG-A04-F09: empty and non-array items fall back to the normal badge', async () => {
  const empty = await add([]);
  expect(nodes(empty)).toHaveLength(0);
  expect(empty.shadowRoot?.querySelector('[part="base"]')).not.toBeNull();
  const wrong = await add('nope');
  expect(nodes(wrong)).toHaveLength(0);
});

test('BADG-A04-F09: duplicate keys get unique derived keys', async () => {
  const badge = await add([
    { key: 'k', text: '1' },
    { key: 'k', text: '2' },
  ]);
  const keys = nodes(badge).map((n) => n.dataset.key);
  expect(new Set(keys).size).toBe(2);
});

test('BADG-A04-F09: many items render and hidden items are skipped', async () => {
  const many = Array.from({ length: 500 }, (_, i) => ({
    value: i,
    hidden: i % 2 === 1,
  }));
  const badge = await add(many);
  expect(nodes(badge)).toHaveLength(250);
  expect(badge.itemStates[249]?.size).toBe(250);
});

test('BADG-A05-F06: each item has a name, position, size and state', async () => {
  const badge = await add([
    { text: '3', label: '3 unread messages', selected: true },
    { text: 'Beta', disabled: true },
    { value: 9 },
  ]);
  const states = badge.itemStates;
  expect(states.map((s) => s.name)).toEqual(['3 unread messages', 'Beta', '9']);
  expect(states.map((s) => [s.position, s.size])).toEqual([
    [1, 3],
    [2, 3],
    [3, 3],
  ]);
  expect(states.map((s) => s.state)).toEqual(['selected', 'disabled', '']);
  const rendered = nodes(badge);
  expect(rendered[0]?.getAttribute('aria-label')).toBe('3 unread messages');
  expect(rendered[1]?.getAttribute('aria-posinset')).toBe('2');
  expect(rendered[1]?.getAttribute('aria-setsize')).toBe('3');
  expect(rendered[1]?.getAttribute('role')).toBe('listitem');
});

test('BADG-A05-F06: states update immediately and hidden items leave the set', async () => {
  const badge = await add([{ text: 'a' }, { text: 'b' }, { text: 'c' }]);
  badge.items = [
    { text: 'a' },
    { text: 'b', hidden: true },
    { text: 'c', selected: true },
  ];
  await badge.updateComplete;
  const rendered = nodes(badge);
  expect(rendered).toHaveLength(2);
  expect(rendered[1]?.getAttribute('aria-posinset')).toBe('2');
  expect(rendered[1]?.getAttribute('aria-setsize')).toBe('2');
  expect(rendered[1]?.getAttribute('aria-current')).toBe('true');
});
