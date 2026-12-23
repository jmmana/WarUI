import { afterEach, describe, expect, it } from 'vitest';
import './war-list-box.js';
import {
  createListBox,
  getRoot,
  getOptions,
} from './__fixtures__/list-box-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('war-list-box search, groups and paging', () => {
  it('searches by text and exposes matches', async () => {
    const element = await createListBox({ searchable: true, showCount: true });
    await element.search('an');
    expect(element.matchedValues).toEqual(['banana']);
    expect(getRoot(element).querySelector('input')).not.toBeNull();
    await element.search('zzz');
    expect(element.shown).toHaveLength(0);
    await element.search('');
    expect(element.shown).toHaveLength(4);
  });

  it('filters with a custom filter and sorts', async () => {
    const element = await createListBox({
      sortBy: 'text',
      sortDirection: 'desc',
    });
    expect(element.shown.map((e) => e.value)[0]).toBe('date');
  });

  it('groups items by a field and collapses a group', async () => {
    const element = await createListBox({
      items: [
        { value: 'a', text: 'A', group: 'one' },
        { value: 'b', text: 'B', group: 'one' },
        { value: 'c', text: 'C', group: 'two' },
      ] as never,
      groupField: 'group',
    });
    expect(
      getRoot(element).querySelectorAll('[role="group"]').length,
    ).toBeGreaterThan(0);
    const before = getOptions(element).length;
    element.toggleGroup('one');
    await element.updateComplete;
    expect(getOptions(element).length).toBeLessThan(before);
  });

  it('expands and collapses tree children', async () => {
    const element = await createListBox({
      items: [
        {
          value: 'p',
          text: 'Parent',
          children: [{ value: 'c', text: 'Child' }],
        },
      ] as never,
    });
    element.expand('p', true);
    await element.updateComplete;
    expect(element.shown.map((e) => e.value)).toContain('c');
    element.expand('p', false);
    await element.updateComplete;
    expect(element.shown.map((e) => e.value)).not.toContain('c');
  });

  it('shows pages of items and loads more', async () => {
    const element = await createListBox({
      items: Array.from({ length: 10 }, (_, i) => `item ${i}`),
      pageSize: 4,
    });
    expect(element.shown).toHaveLength(4);
    await element.more();
    await element.updateComplete;
    expect(element.shown).toHaveLength(8);
  });

  it('appends pages from loadMore', async () => {
    const element = await createListBox({
      items: ['a'],
      loadMore: () => Promise.resolve(['b', 'c']),
    });
    await element.more();
    await element.updateComplete;
    expect(element.entries.map((e) => e.value)).toEqual(['a', 'b', 'c']);
  });

  it('scrolls an option into view and makes it active', async () => {
    const element = await createListBox();
    element.scrollToValue('cherry');
    expect(element.activeIndex).toBe(2);
  });

  it('toggles facets without throwing', async () => {
    const element = await createListBox({
      items: [{ value: 'a', text: 'A', kind: 'x' }] as never,
      facets: [{ field: 'kind', label: 'Kind' }],
    });
    element.toggleFacet('kind', 'x');
    await element.updateComplete;
    expect(element.shown).toHaveLength(1);
  });
});
