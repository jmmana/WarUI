import { dataviewExample } from '../../lib/data-view-example.js';
import {
  createRadios,
  createSelect,
  getEmployees,
  setTable,
} from '../../lib/data-view-state-demo.js';

export default dataviewExample({
  id: 'DATA-A12-F06',
  title: 'Export Scope: View, Selection or Full Dataset',
  expected:
    'The label counts what the chosen scope and columns would export. Every scope keeps the sort. With no selected rows, the selection scope disables Export and says why.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log) {
    const doc = element.ownerDocument;
    setTable(element, getEmployees(40));
    element.rowColumns = element.rowColumns.map((column) => ({
      ...column,
      hidden: column.field === 'id' || column.field === 'salary',
    }));
    element.paging = { pageSize: 10 };
    element.stateOptions = {};
    element.filter = (row) => (row as { team: string }).team !== 'Support';
    element.selectedKeys = [1, 4, 7];
    const count = doc.createElement('p');
    count.setAttribute('role', 'status');
    const reason = doc.createElement('p');
    reason.id = `export-reason-${Math.random().toString(36).slice(2)}`;
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = 'Export';
    button.setAttribute('aria-describedby', reason.id);
    const show = () => {
      const rows = element.getExportRowCount({ scope: scope() as 'page' });
      const shown = element.rowColumns.filter((column) => !column.hidden).length;
      count.textContent = `${rows} rows, ${columns() === 'all' ? element.rowColumns.length : shown} columns`;
      button.disabled = !rows;
      reason.textContent = rows ? '' : 'Select at least one row to export the selection.';
    };
    const scope = createRadios(element, 'Scope', ['page', 'view', 'selection', 'all'], () => show());
    const columns = createRadios(element, 'Columns', ['visible', 'all'], () => show());
    const values = createRadios(element, 'Values', ['formatted', 'raw'], () => show());
    const format = createSelect(element, 'Format', ['csv', 'json']);
    element.before(count, button, reason);
    element.addEventListener('war-selection-change', () => queueMicrotask(show));
    element.addEventListener('war-page-change', () => queueMicrotask(show));
    void element.updateComplete.then(show);
    button.addEventListener('click', () => {
      const result = element.exportData({
        format: format.value,
        scope: scope() as 'page',
        columns: columns() as 'all',
        values: values() as 'raw',
      });
      log(result?.content ?? 'cancelled');
    });
  },
});
