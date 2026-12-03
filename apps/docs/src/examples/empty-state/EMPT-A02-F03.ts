import { emptyStateExample } from '../../lib/empty-state-example.js';

const demo = emptyStateExample(
  'EMPT-A02-F03',
  'Table row',
  'Change the column count to see the native empty cell span the table.',
  {
    name: 'columns',
    label: 'Columns',
    type: 'number',
    default: 3,
    min: 1,
    max: 12,
  },
  { type: 'no-results', for: 'table' },
);

export default {
  ...demo,
  sources: {
    ...demo.sources,
    html: '<table><tbody><tr><td colspan="3"><war-empty-state for="table" type="no-results"></war-empty-state></td></tr></tbody></table>',
  },
  async render(
    target: HTMLElement,
    values: Readonly<Record<string, string | boolean | number>>,
  ) {
    const table = target.ownerDocument.createElement('table');
    table.style.inlineSize = '100%';
    const columns = Number(values.columns);
    const headers = table.createTHead().insertRow();
    for (let i = 0; i < columns; i++) {
      const header = target.ownerDocument.createElement('th');
      header.scope = 'col';
      header.textContent = String(i + 1);
      headers.append(header);
    }
    const cell = table.createTBody().insertRow().insertCell();
    cell.colSpan = columns;
    target.append(table);
    await demo.render(cell, values);
  },
};
