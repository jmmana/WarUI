import { dataviewExample } from '../../lib/data-view-example.js';
import { createField, createPreview, createSelect, createToggle, getEmployees, setTable } from '../../lib/data-view-state-demo.js';

export default dataviewExample({
  id: 'DATA-A12-F09',
  title: 'URL Query String Sync',
  expected:
    'Sorting adds a parameter such as g_sort=salary.desc and leaves the others alone. With push history, Back undoes the last change and the view says it was updated. Opening the copied URL restores the view; a parameter that cannot be read is rejected.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    const doc = element.ownerDocument;
    setTable(element, getEmployees(60));
    element.paging = { pageSize: 10 };
    const mode = createSelect(element, 'History', ['replace', 'push']);
    const prefix = doc.createElement('input');
    prefix.value = 'g_';
    createField(element, 'Parameter prefix', prefix);
    const slices = (['sort', 'filters', 'page'] as const).map((name) => [name, createToggle(element, name, true)] as const);
    const address = createPreview(element, 'Address bar');
    const show = () => {
      address.textContent = location.search || '(no parameters)';
    };
    const connect = () => {
      element.stateOptions = {
        persistence: { storage: 'url' },
        urlSync: {
          format: 'params',
          paramPrefix: prefix.value,
          historyMode: mode.value as 'replace' | 'push',
          include: slices.filter(([, box]) => box.checked).map(([name]) => name),
        },
      };
    };
    connect();
    for (const control of [mode, prefix, ...slices.map(([, box]) => box)]) control.addEventListener('change', connect);
    element.addEventListener('war-url-state-change', show);
    element.addEventListener('war-state-rejected', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    doc.defaultView!.addEventListener('popstate', show);
    show();
    button('Sort by salary', () => element.setSort({ field: 'salary', direction: 'desc' }));
    button('Back', () => history.back());
    button('Forward', () => history.forward());
    button('Copy URL', () =>
      void navigator.clipboard?.writeText(location.href).then(
        () => log('Copied'),
        () => log(location.href),
      ),
    );
  },
});
