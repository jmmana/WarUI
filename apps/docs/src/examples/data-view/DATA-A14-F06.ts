import { dataviewExample } from '../../lib/data-view-example.js';
import { products } from '../../lib/data-view-demo.js';
import { renderEventLog } from '../../lib/data-view-event-log.js';

export default dataviewExample({
  id: 'DATA-A14-F06',
  title: 'Typed events and event log',
  expected:
    'Each interaction adds entries in the order the events are dispatched, with their payload. A row click with selection gives war-selection-change and then war-item-click. Layout and toggle changes made by the application say source api. The payload of every event is typed in WarDataViewEventDetails, keyed by its name without the war- prefix; the events in WarDataViewCancelableEvent (before copy, export, item creation, drop, deletion and batch save, drag start, edit start, the editor guard and the warning before printing many rows) can be cancelled. There is no cancelable sort event.',
  controls: [],
  attributes: () => [
    ['searchable', true],
    ['selection-mode', 'multiple'],
  ],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.fieldMap = { title: 'name' };
    element.data = products(12);
    element.paging = { mode: 'pager', pageSize: 5 };
    renderEventLog(element, log);
    button('Sort by price (application)', () =>
      element.setSort({ field: 'price', direction: 'desc' }),
    );
  },
});
