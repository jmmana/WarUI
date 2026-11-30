import { describe, expect, it, vi } from 'vitest';
import { GroupModel, OptionModel, type GroupModelConfig } from './index.js';

interface City {
  name: string;
  country?: string;
}

const cities: City[] = [
  { name: 'Paris', country: 'France' },
  { name: 'Berlin', country: 'Germany' },
  { name: 'Lyon', country: 'France' },
  { name: 'Nowhere' },
  { name: 'Munich', country: 'Germany' },
  { name: 'Nice', country: 'France' },
];

function make(config: Partial<GroupModelConfig<City>> = {}) {
  const model = new OptionModel<City>(cities, { textField: 'name' });
  const groups = new GroupModel<City>({ groupBy: 'country', ...config });
  return { model, groups };
}

const shape = (g: GroupModel<City>) =>
  g.rows.map((r) =>
    r.type === 'header'
      ? `#${r.label}(${r.count}/${r.total})`
      : r.type === 'option'
        ? r.option.label
        : `+${r.hidden}`,
  );

describe('grouping basics', () => {
  it('groups by field in order of appearance with fallback last', () => {
    const { model, groups } = make();
    groups.setItems(model.options);
    expect(shape(groups)).toEqual([
      '#France(3/3)',
      'Paris',
      'Lyon',
      'Nice',
      '#Germany(2/2)',
      'Berlin',
      'Munich',
      '#Other(1/1)',
      'Nowhere',
    ]);
  });

  it('supports a key function and labels', () => {
    const { model, groups } = make({
      groupBy: (c) => c.country?.[0],
      groupLabel: (k) => `Starts with ${k}`,
    });
    groups.setItems(model.options);
    expect(shape(groups)[0]).toBe('#Starts with F(3/3)');
  });

  it('hides ungrouped items when fallbackGroup is false', () => {
    const { model, groups } = make({ fallbackGroup: false });
    groups.setItems(model.options);
    expect(shape(groups)).not.toContain('Nowhere');
  });

  it('orders groups explicitly or with a comparer', () => {
    const { model, groups } = make({ groupOrder: ['Germany', 'France'] });
    groups.setItems(model.options);
    expect(shape(groups)[0]).toBe('#Germany(2/2)');
    groups.update({ groupOrder: (a, b) => a.localeCompare(b) });
    expect(shape(groups)[0]).toBe('#France(3/3)');
  });

  it('sorts within groups', () => {
    const { model, groups } = make({
      sortWithin: (a, b) => a.label.localeCompare(b.label),
    });
    groups.setItems(model.options);
    expect(shape(groups).slice(1, 4)).toEqual(['Lyon', 'Nice', 'Paris']);
  });

  it('drops empty groups unless asked to show them', () => {
    const { model, groups } = make({ knownGroups: ['Spain'] });
    groups.setItems(model.options);
    expect(shape(groups).join()).not.toContain('Spain');
    groups.update({ showEmptyGroups: true });
    expect(
      groups.rows.some(
        (r) => r.type === 'header' && r.key === 'Spain' && r.empty,
      ),
    ).toBe(true);
  });
});

describe('collapse', () => {
  it('toggles and hides options of collapsed groups', () => {
    const { model, groups } = make();
    groups.setItems(model.options);
    groups.toggle('France');
    expect(shape(groups)[0]).toBe('#France(0/3)');
    expect(groups.options.map((o) => o.label)).toEqual([
      'Berlin',
      'Munich',
      'Nowhere',
    ]);
    groups.toggle('France');
    expect(groups.options).toHaveLength(6);
  });

  it('applies the initial state once', () => {
    const { model, groups } = make({ initialCollapsed: ['Germany'] });
    groups.setItems(model.options);
    expect(groups.isCollapsed('Germany')).toBe(true);
    groups.expand('Germany');
    groups.setItems(model.options);
    expect(groups.isCollapsed('Germany')).toBe(false);
  });

  it('persists and restores through storage', () => {
    let saved: readonly string[] | undefined;
    const storage = {
      load: () => saved,
      save: vi.fn((k: readonly string[]) => {
        saved = k;
      }),
    };
    const first = make({ storage });
    first.groups.setItems(first.model.options);
    first.groups.collapse('France');
    const second = make({ storage, initialCollapsed: 'none' });
    second.groups.setItems(second.model.options);
    expect(second.groups.isCollapsed('France')).toBe(true);
  });

  it('auto-expands groups with matches while typing without losing user state', () => {
    const { model, groups } = make({ initialCollapsed: 'all' });
    groups.setItems(model.options);
    expect(groups.options).toHaveLength(0);
    groups.setItems(
      model.options.filter((o) => o.label.startsWith('N')),
      'n',
    );
    expect(groups.options.map((o) => o.label)).toEqual(['Nice', 'Nowhere']);
    groups.setItems(model.options, '');
    expect(groups.options).toHaveLength(0);
  });

  it('a manual collapse wins over auto-expand during the same query', () => {
    const { model, groups } = make();
    groups.setItems(model.options, 'a');
    groups.collapse('France');
    expect(groups.options.map((o) => o.label)).not.toContain('Paris');
  });

  it('can be disabled', () => {
    const { model, groups } = make({ collapsible: false });
    groups.setItems(model.options);
    groups.collapse('France');
    expect(groups.isCollapsed('France')).toBe(false);
  });

  it('collapseAll and expandAll', () => {
    const { model, groups } = make();
    groups.setItems(model.options);
    groups.collapseAll();
    expect(groups.options).toHaveLength(0);
    groups.expandAll();
    expect(groups.options).toHaveLength(6);
  });
});

describe('limits', () => {
  it('limits per group and reveals the rest', () => {
    const { model, groups } = make({ maxPerGroup: 2 });
    groups.setItems(model.options);
    expect(shape(groups).slice(0, 4)).toEqual([
      '#France(2/3)',
      'Paris',
      'Lyon',
      '+1',
    ]);
    groups.showMore('France');
    expect(shape(groups).slice(0, 5)).toEqual([
      '#France(3/3)',
      'Paris',
      'Lyon',
      'Nice',
      '#Germany(2/2)',
    ]);
  });
});

describe('keyboard movement', () => {
  it('skips headers and more rows and wraps', () => {
    const { model, groups } = make({ maxPerGroup: 2 });
    groups.setItems(model.options);
    let at = groups.move(undefined, 1);
    expect(groups.rows[at ?? -1]).toMatchObject({ type: 'option' });
    const seen: string[] = [];
    for (let i = 0; i < 6; i++) {
      const row = groups.rows[at ?? -1];
      if (row?.type === 'option') seen.push(row.option.label);
      at = groups.move(at, 1);
    }
    expect(seen).toEqual([
      'Paris',
      'Lyon',
      'Berlin',
      'Munich',
      'Nowhere',
      'Paris',
    ]);
    expect(groups.move(groups.move(undefined, 1), -1)).toBeDefined();
  });

  it('does not wrap when asked and returns undefined for an empty list', () => {
    const { model, groups } = make();
    groups.setItems([]);
    expect(groups.move(undefined, 1)).toBeUndefined();
    groups.setItems(model.options);
    const last = groups.move(undefined, -1);
    expect(groups.move(last, 1, false)).toBe(last);
    expect(groups.groupAt(last ?? 0)).toBeDefined();
  });
});
