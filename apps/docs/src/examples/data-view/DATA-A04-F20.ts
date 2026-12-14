import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F20',
  title: 'Server-provided facet counts and options',
  expected:
    'Counts render from the server payload, searching inside a facet calls loadFacetOptions, and missing counts never break rendering.',
  controls: [check('counts', 'requestFacetCounts', true)],
  attributes: () => [
    ['layout', 'list'],
    ['mode', 'server'],
  ],
  setup(element, values) {
    element.mode = 'server';
    element.requestFacetCounts = values.counts !== false;
    element.fieldMap = { title: 'name', subtitle: 'brand' };
    element.keyField = 'id';
    element.facets = [
      { field: 'brand', label: 'Brand', type: 'checkbox', typeahead: true },
    ];
    const brands = ['Acme', 'Globex', 'Initech', 'Umbrella', 'Hooli'];
    element.dataSource = {
      query: (query) => {
        const text = String(
          (query.facetOptions as { query?: string } | undefined)?.query ?? '',
        ).toLowerCase();
        return new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                items: Array.from({ length: 20 }, (_, id) => ({
                  id,
                  name: `Listing ${id}`,
                  brand: brands[id % 5],
                })),
                total: 20,
                facets: {
                  brand: {
                    options: brands
                      .filter((b) => b.toLowerCase().includes(text))
                      .map((value, i) => ({ value, count: 1000 - i * 111 })),
                  },
                },
              }),
            300,
          ),
        );
      },
    };
  },
});
