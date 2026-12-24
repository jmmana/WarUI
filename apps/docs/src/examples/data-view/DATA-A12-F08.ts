import { dataviewExample } from '../../lib/data-view-example.js';
import {
  createSelect,
  createToggle,
  getEmployees,
  setTable,
} from '../../lib/data-view-state-demo.js';

export default dataviewExample({
  id: 'DATA-A12-F08',
  title: 'Clipboard Copy of Selected Items',
  expected:
    'Select rows and press Ctrl or Cmd+C, or use the button. A message says how many rows were copied; paste into the box to see the tab-separated text.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    const doc = element.ownerDocument;
    setTable(element, getEmployees(8));
    element.stateOptions = { clipboard: {} };
    element.selectedKeys = [1, 2, 3];
    const headers = createToggle(element, 'Include headers', true);
    const html = createToggle(element, 'HTML format', true);
    const values = createSelect(element, 'Values', ['formatted', 'raw']);
    const paste = doc.createElement('textarea');
    paste.setAttribute('aria-label', 'Paste target');
    paste.rows = 5;
    element.after(paste);
    const apply = () => {
      element.stateOptions = {
        clipboard: {
          includeHeaders: headers.checked,
          formats: html.checked ? ['text', 'html'] : ['text'],
          values: values.value as 'formatted' | 'raw',
        },
      };
    };
    for (const control of [headers, html, values]) control.addEventListener('change', apply);
    element.addEventListener('war-copied', (event) =>
      log(`Copied ${(event as CustomEvent<{ rowCount: number }>).detail.rowCount} rows`),
    );
    element.addEventListener('war-copy-error', (event) =>
      log((event as CustomEvent<{ message: string }>).detail.message),
    );
    button('Copy selection', () => {
      // A refused write is reported by war-copy-error.
      element.copySelection().catch(() => {});
    });
  },
});
