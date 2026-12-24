import { describe, expect, it } from 'vitest';
import example from '../examples/data-view/DATA-A14-F03.js';
import { apiRows } from './api.js';
import { filterEntries, renderReference } from './data-view-reference-view.js';
import type { ReferenceEntry } from './data-view-reference/build.js';

const entry = (
  name: string,
  more: Partial<ReferenceEntry> = {},
): ReferenceEntry => ({
  kind: 'option',
  name,
  type: 'string',
  since: '2.0.0',
  description: 'Height of a Row.',
  ...more,
});
const all = { filter: '', category: 'all', deprecated: false, version: 'next' };

describe('data-view reference view', () => {
  it('filters on name and description without regard to case', () => {
    const entries = [
      entry('rowGap'),
      entry('theme', { description: 'Colors.' }),
    ];
    for (const filter of ['ROW', 'height of a row'])
      expect(filterEntries(entries, { ...all, filter })).toEqual([entries[0]]);
  });

  it('shows a version only what existed by then', () => {
    const entries = [entry('a'), entry('b', { since: 'next' })];
    expect(filterEntries(entries, { ...all, version: '2.0.0' })).toEqual([
      entries[0],
    ]);
  });

  it('hides deprecated entries until asked, then says what replaces them', () => {
    const entries = [
      entry('old', { deprecated: 'Removed in 3.0.0; use rowGap.' }),
    ];
    const target = document.createElement('div');
    renderReference(target, entries, all);
    expect(target.textContent).not.toContain('use rowGap');
    renderReference(target, entries, { ...all, deprecated: true });
    expect(target.textContent).toContain('Removed in 3.0.0; use rowGap.');
  });

  it('folds a long type behind a button that says whether it is open', () => {
    const type = Array.from({ length: 30 }, (_, at) => `"v${at}"`).join(' | ');
    const target = document.createElement('div');
    renderReference(target, [entry('long', { type })], all);
    const button = target.querySelector('button')!;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.click();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(target.querySelector('code')!.textContent).toBe(type);
  });

  it('draws the generated tables with scoped headers and a count', async () => {
    const target = document.createElement('div');
    await example.render(target, { filter: 'selection', category: 'event' });
    expect(target.querySelector('[role="status"]')!.textContent).toMatch(
      /^\d+ of \d+ entries$/,
    );
    expect(target.querySelectorAll('table')).toHaveLength(1);
    expect(
      target.querySelector('#api-event-war-selection-change > th'),
    ).not.toBeNull();
  });

  it('puts the events and their types in the API tab', () => {
    const rows = apiRows('war-data-view');
    const event = rows.find((row) => row.name === 'war-selection-change')!;
    expect(event.kind).toBe('Event');
    expect(event.type).toContain('WarDataViewSelectionChange');
    expect(rows.some((row) => row.kind === 'Attribute')).toBe(true);
  });
});
