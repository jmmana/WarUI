/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/unbound-method, @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
// The parts of sorting, search, facets and presets (DATA-A14-F09).
import { expect } from 'vitest';
import { memoryPresetStorage } from '../presets.js';
import { list, mount, part, has, ready, click, type PartState } from './part-states.js';

export const QUERY_STATES: PartState[] = [
  [
    'sorting by several levels',
    'sort sort-button sort-direction sort-list sort-option',
    async (parts) => {
      const view = await mount({ data: list(3), sortOptions: [{ field: 'name' }, { field: 'id' }] });
      view.setSort({ field: 'name', direction: 'asc' });
      await click(view, '[part="sort-button"]');
      await has(view, parts);
    },
  ],
  [
    'the sort levels open',
    'sort-levels sort-level sort-level-field sort-level-direction sort-level-up sort-level-down sort-level-remove sort-level-actions sort-add-level sort-level-hint sort-reset',
    async (parts) => {
      const view = await mount({
        data: list(3),
        multiSort: true,
        maxSortLevels: 2,
        sortOptions: [{ field: 'name' }, { field: 'id' }, { field: 'x' }],
      });
      view.setSort([
        { field: 'name', direction: 'asc' },
        { field: 'id', direction: 'desc' },
      ]);
      await click(view, '[part="sort-button"]');
      await has(view, parts);
    },
  ],
  [
    'a search with a scope',
    'search search-input search-hint search-count search-clear search-scope',
    async (parts) => {
      const view = await mount({
        data: list(3),
        searchable: true,
        searchScopeSelector: true,
        searchFields: [{ field: 'name', label: 'Name' }],
      });
      view.setSearch('Item 1');
      await has(view, parts);
    },
  ],
  [
    'filtered by facets',
    'facets facet facet-toggle facet-body facet-options facet-option facet-count facet-search facet-more facet-mode facet-histogram facet-bar facet-range-min facet-range-max facet-error facet-range-note facet-date-from facet-date-to chips chip chip-remove clear-all',
    async (parts) => {
      const view = await mount({
        data: list(8, (id) => ({ brand: `B${id % 4}`, price: id * 10, tags: ['a', 'b'], d: '2026-03-11' })),
        facets: [
          { field: 'brand', type: 'checkbox', searchable: true, limit: 2 },
          { field: 'price', type: 'range', showHistogram: true, bucketCount: 4 },
          { field: 'tags', type: 'tag', allowMatchModeToggle: true, typeahead: true, limit: 1 },
          { id: 'when', field: 'd', type: 'date', timeZone: 'Asia/Tokyo' },
        ],
        showFilterChips: true,
        showClearAll: true,
        now: () => new Date('2026-03-11T12:00:00Z'),
      });
      view.setFacetValue('when', { preset: 'today' });
      await has(view, 'facet-range-note facet-more');
      view.setFacetValue('brand', ['B1']);
      view.setFacetValue('price', { min: 0, max: 100 });
      const min = await ready(view, '[part="facet-range-min"]');
      min.value = '999';
      min.dispatchEvent(new Event('change'));
      await has(view, parts);
    },
  ],
  [
    'a saved preset that was changed, being saved under a name',
    'presets preset-select preset-save preset-modified preset-delete preset-name',
    async (parts) => {
      const view = await mount({
        data: list(2),
        searchable: true,
        presetStorage: memoryPresetStorage(),
        presetScope: ['search'],
        presets: [{ id: 'own', name: 'Own', state: { search: 'Item' } }],
        defaultPresetId: 'own',
      });
      await ready(view, '[part="preset-select"]');
      await view.savePreset('Mine');
      view.setSearch('x');
      await has(view, 'preset-modified preset-delete');
      await click(view, '[part="preset-save"]');
      await ready(view, '[part="preset-name"]');
      expect(['presets', 'preset-select', 'preset-modified', 'preset-delete', 'preset-name'].filter((name) => !part(view, name))).toEqual([]);
      // The save button gives its place to the name field while saving.
      view.presetSaving = false;
      await has(view, parts.replace(' preset-name', ''));
    },
  ],
  [
    'presets that could not be read',
    'preset-error',
    async (parts) => {
      const view = await mount({
        data: list(2),
        presetStorage: { read: () => Promise.reject(new Error('down')), write: () => Promise.reject(new Error('down')) },
        presets: [],
      });
      await view.savePreset?.('Mine')?.catch?.(() => undefined);
      await has(view, parts);
    },
  ],
];
