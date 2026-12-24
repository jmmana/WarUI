import { dataviewExample } from '../../lib/data-view-example.js';
import { createField, createSelect, createToggle, getEmployees, setTable } from '../../lib/data-view-state-demo.js';

export default dataviewExample({
  id: 'DATA-A12-F10',
  title: 'Print-Friendly Output',
  expected:
    'Print preview opens the print dialog on a plain table with every row in scope, not only the drawn ones. The head repeats on every page, each group starts a page when asked, and the list is unchanged afterwards.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    setTable(element, getEmployees(300));
    element.groupBy = 'team';
    element.virtual = true;
    element.style.blockSize = '20rem';
    element.style.overflow = 'auto';
    element.selectedKeys = [1, 2, 3];
    const scope = createSelect(element, 'Scope', ['view', 'selection']);
    const breaks = createToggle(element, 'Page break on group');
    const orientation = createSelect(element, 'Orientation', ['portrait', 'landscape']);
    const title = element.ownerDocument.createElement('input');
    title.value = 'Pick list';
    createField(element, 'Title', title);
    element.addEventListener('war-after-print', () => log('Print dialog closed'));
    button('Print preview', () =>
      element.print({
        asTable: true,
        scope: scope.value as 'view' | 'selection',
        pageBreakOnGroup: breaks.checked,
        orientation: orientation.value as 'portrait' | 'landscape',
        title: title.value,
      }),
    );
  },
});
