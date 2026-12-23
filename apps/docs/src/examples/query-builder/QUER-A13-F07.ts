import type { Example } from '../../lib/examples.js';
import { toGridFilter } from '@warlockcode/warui-core/query-builder/to-grid-filter';
import {
  PEOPLE,
  PEOPLE_FIELDS,
  START_QUERY,
  renderQueryBuilder,
  queryBuilderSources,
} from '../../lib/query-builder-example.js';

const example: Example = {
  featureId: 'QUER-A13-F07',
  title: 'Filter a WarGrid',
  description:
    'toGridFilter returns the filter tree of WarGrid, so the grid applies the query with its own filter store.',
  expectedBehavior: 'The grid shows the matching rows after every change.',
  element: 'war-query-builder',
  status: 'stable',
  controls: [],
  sources: queryBuilderSources(
    '',
    "grid.filters = {};\nbuilder.addEventListener('war-change', () => grid.filterApi.setAdvanced(toGridFilter(builder.value, { fields })));",
  ),
  async render(target, values) {
    void values;
    await import('@warlockcode/warui/components/grid/war-grid');
    const grid = target.ownerDocument.createElement('war-grid');
    grid.label = 'People';
    grid.columns = PEOPLE_FIELDS.map((field) => ({
      id: field.name,
      field: field.name,
      header: field.label ?? field.name,
    }));
    grid.rowData = PEOPLE.map((person, id) => ({ id: String(id), ...person }));
    grid.filters = {};
    grid.height = 260;
    const apply = async (query: typeof START_QUERY) => {
      await grid.updateComplete;
      grid.filterApi?.setAdvanced(
        toGridFilter(query, { fields: PEOPLE_FIELDS }),
      );
    };
    const builder = await renderQueryBuilder(target, {}, (query) =>
      JSON.stringify(toGridFilter(query, { fields: PEOPLE_FIELDS })),
    );
    builder.addEventListener('war-change', () => void apply(builder.value));
    target.append(grid);
    await apply(builder.value);
  },
};

export default example;
