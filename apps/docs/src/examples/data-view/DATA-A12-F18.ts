import { dataviewExample } from '../../lib/data-view-example.js';
import { createButton, createPanel, createViewBus, setBusTable } from '../../lib/data-view-bus-demo.js';
import { createField, createToggle } from '../../lib/data-view-state-demo.js';

export default dataviewExample({
  id: 'DATA-A12-F18',
  title: 'External Search Integration',
  expected:
    'Typing in the outside box filters the rows after the delay and shows the number of matches, marked in the cells. Clearing on either side clears both.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element) {
    const doc = element.ownerDocument;
    setBusTable(element, 100);
    const fields = doc.createElement('select');
    fields.multiple = true;
    for (const field of ['name', 'team'])
      fields.add(new Option(field, field, true, true));
    createField(element, 'Searchable fields', fields);
    const delay = doc.createElement('input');
    Object.assign(delay, { type: 'range', min: '0', max: '1000', step: '100', value: '200' });
    createField(element, 'Delay (ms)', delay);
    const mark = createToggle(element, 'Highlight matches', true);
    const box = doc.createElement('input');
    box.type = 'search';
    box.setAttribute('role', 'searchbox');
    createField(element, 'Search all employees', box);
    const count = doc.createElement('p');
    count.setAttribute('role', 'status');
    const panel = createPanel(element, 'Search result');
    let bus: ReturnType<typeof createViewBus>;
    const connect = () => {
      bus = createViewBus(element, {
        quickFilter: {
          fields: [...fields.selectedOptions].map((option) => option.value),
          debounceMs: Number(delay.value),
          highlightMatches: mark.checked,
        },
      });
      bus.subscribe('view:resultCount', (value) => {
        count.textContent = `${(value as { count: number }).count} matches`;
      });
      // A search cleared or typed in the list itself shows up in the outside box too.
      bus.subscribe('view:stateChanged', (value) => {
        const text = (value as { state: { filters?: { search: string } } }).state.filters?.search;
        if (text !== undefined && doc.activeElement !== box) box.value = text;
      });
    };
    connect();
    for (const control of [fields, delay, mark]) control.addEventListener('change', connect);
    box.addEventListener('input', () => bus.publish('cmd:setQuickFilter', { text: box.value }));
    panel.append(
      count,
      createButton(doc, 'Clear search', () => {
        box.value = '';
        bus.publish('cmd:setQuickFilter', { text: '' });
      }),
    );
  },
});
