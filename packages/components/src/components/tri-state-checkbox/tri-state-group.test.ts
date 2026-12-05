import { expect, test } from 'vitest';
import {
  buildGroupChangePayload,
  deriveStateFromChildren,
  deriveTableHeaderState,
  getGroupSummary,
  WarTriStateGroup,
} from './tri-state-group.js';

test('TRIS-A02-F01 aggregates empty, homogeneous and mixed selections', () => {
  expect(deriveStateFromChildren([])).toBe('unchecked');
  expect(deriveStateFromChildren(['unchecked', 'unchecked'])).toBe('unchecked');
  expect(deriveStateFromChildren(['checked', 'checked'])).toBe('checked');
  expect(deriveStateFromChildren(['checked', 'unchecked'])).toBe(
    'indeterminate',
  );
  expect(deriveStateFromChildren(['checked', 'indeterminate'])).toBe(
    'indeterminate',
  );
});

const items = [
  { id: 'one', value: 'read', state: 'checked' },
  { id: 'two', state: 'indeterminate' },
  { id: 'three', state: 'checked', disabled: true },
  { id: 'four', state: 'unchecked' },
] as const;

test('TRIS-A02-F06 counts every child and returns the derived state', () => {
  expect(getGroupSummary(items)).toEqual({
    total: 4,
    checkedCount: 2,
    indeterminateCount: 1,
    uncheckedCount: 1,
    state: 'indeterminate',
  });
});

test('TRIS-A02-F10 derives the header state from selectable row totals', () => {
  expect(deriveTableHeaderState(0, 0)).toBe('unchecked');
  expect(deriveTableHeaderState(0, 4)).toBe('unchecked');
  expect(deriveTableHeaderState(1, 4)).toBe('indeterminate');
  expect(deriveTableHeaderState(4, 4)).toBe('checked');
});

test('TRIS-A02-F12 keeps selected IDs and mapped values in input order', () => {
  expect(buildGroupChangePayload(items)).toMatchObject({
    selectedIds: ['one', 'three'],
    selectedValues: ['read', 'three'],
  });
});

test('TRIS-A02-F02 F03 cascades with configurable disabled and mixed-state policies', () => {
  const tree = [
    {
      id: 'branch',
      state: 'unchecked',
      children: [
        { id: 'leaf', state: 'unchecked' },
        { id: 'locked', state: 'unchecked', disabled: true },
      ],
    },
  ] as const;
  const group = new WarTriStateGroup(tree);
  const notifications: unknown[] = [];
  group.addEventListener('war-tri-state-checkbox-group-change', (event) =>
    notifications.push((event as CustomEvent<unknown>).detail),
  );
  group.setItemState('branch', 'checked');
  expect(group.items[0]?.children?.map(({ state }) => state)).toEqual([
    'checked',
    'unchecked',
  ]);
  expect(group.state).toBe('indeterminate');
  expect(notifications).toHaveLength(1);
  const include = new WarTriStateGroup(tree, {
    skipDisabledOnCascade: false,
    cascadeIndeterminate: true,
  });
  include.setItemState('branch', 'checked');
  expect(include.state).toBe('checked');
  include.setItemState('branch', 'indeterminate');
  expect(include.items[0]?.children?.map(({ state }) => state)).toEqual([
    'indeterminate',
    'indeterminate',
  ]);
  const off = new WarTriStateGroup(tree, { cascade: false });
  off.setItemState('branch', 'checked');
  expect(off.items[0]?.children?.map(({ state }) => state)).toEqual([
    'unchecked',
    'unchecked',
  ]);
  expect(off.state).toBe('checked');
});

test('TRIS-A02-F04 rolls up leaves through three nested levels', () => {
  const group = new WarTriStateGroup([
    {
      id: 'root',
      state: 'unchecked',
      children: [
        {
          id: 'category',
          state: 'unchecked',
          children: [
            { id: 'a', state: 'unchecked' },
            { id: 'b', state: 'unchecked' },
          ],
        },
      ],
    },
  ]);
  group.setItemState('a', 'checked');
  expect(group.items[0]?.children?.[0]?.state).toBe('indeterminate');
  expect(group.state).toBe('indeterminate');
  group.setItemState('category', 'checked');
  expect(group.state).toBe('checked');
  group.setItemState('root', 'unchecked');
  expect(
    group.items[0]?.children?.[0]?.children?.every(
      ({ state }) => state === 'unchecked',
    ),
  ).toBe(true);
});

test('TRIS-A02-F05 calls the custom predicate or falls back to default aggregation', () => {
  const custom = new WarTriStateGroup(items, {
    deriveStateFn: (children) =>
      children.some(({ state }) => state === 'checked') ? 'checked' : undefined,
  });
  expect(custom.state).toBe('checked');
  custom.setItems([]);
  expect(custom.state).toBe('unchecked');
  const fallback = new WarTriStateGroup(items, {
    deriveStateFn: () => undefined,
  });
  expect(fallback.state).toBe('indeterminate');
});

test('TRIS-A02-F07 F08 F11 handles bulk actions and mixed-to-unchecked policy without changing locked children', () => {
  const group = new WarTriStateGroup(items, {
    indeterminateAction: 'uncheck-all',
  });
  group.activateParent();
  expect(group.items.map(({ state }) => state)).toEqual([
    'unchecked',
    'unchecked',
    'checked',
    'unchecked',
  ]);
  group.selectAll();
  expect(group.state).toBe('checked');
  group.invertSelection({ indeterminate: 'unchecked' });
  expect(group.state).toBe('indeterminate');
  expect(group.items[2]?.state).toBe('checked');
  group.clearAll();
  expect(
    group.items
      .filter(({ disabled }) => !disabled)
      .every(({ state }) => state === 'unchecked'),
  ).toBe(true);
});

test('TRIS-A02-F09 recalculates when rows are filtered or removed and preserves filtered state', () => {
  const group = new WarTriStateGroup(items);
  group.setFilter(() => false);
  expect(group.state).toBe('unchecked');
  group.selectAll();
  group.setFilter();
  expect(group.items.map(({ state }) => state)).toEqual(
    items.map(({ state }) => state),
  );
  group.setItems(items.slice(3));
  expect(group.state).toBe('unchecked');
});

test('TRIS-A02-F12 includes mixed IDs, total and deterministic fallback IDs', () => {
  expect(
    buildGroupChangePayload([
      { state: 'checked' },
      { value: 'part', state: 'indeterminate' },
    ]),
  ).toEqual({
    state: 'indeterminate',
    selectedIds: ['0'],
    selectedValues: ['0'],
    indeterminateIds: ['part'],
    totalCount: 2,
  });
});
