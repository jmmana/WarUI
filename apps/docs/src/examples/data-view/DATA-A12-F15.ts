import { dataviewExample } from '../../lib/data-view-example.js';
import { createField, createSelect, getEmployees, setTable } from '../../lib/data-view-state-demo.js';

export default dataviewExample({
  id: 'DATA-A12-F15',
  title: 'Deep Linking to Items',
  expected:
    'Reveal turns to the page of the item, scrolls to it and outlines it for the chosen time, or selects or focuses it. An unknown key shows a notice; an item hidden by the search offers to clear it.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    const doc = element.ownerDocument;
    setTable(element, getEmployees(200));
    element.paging = { pageSize: 25 };
    element.searchable = true;
    const key = doc.createElement('input');
    key.type = 'number';
    key.value = '160';
    createField(element, 'Item key', key);
    const mode = createSelect(element, 'On resolve', ['highlight', 'select', 'focus']);
    const duration = doc.createElement('input');
    Object.assign(duration, { type: 'range', min: '1000', max: '10000', step: '1000', value: '3000' });
    createField(element, 'Highlight (ms)', duration);
    const notice = doc.createElement('p');
    notice.setAttribute('role', 'status');
    element.before(notice);
    const connect = () => {
      element.stateOptions = {
        deepLink: {
          param: 'item',
          onResolve: mode.value as 'highlight' | 'select' | 'focus',
          highlightMs: Number(duration.value),
        },
      };
    };
    connect();
    for (const control of [mode, duration]) control.addEventListener('change', connect);
    element.addEventListener('war-item-revealed', () => notice.replaceChildren());
    element.addEventListener('war-item-not-found', (event) => {
      const { key: missing, clearFilters } = (event as CustomEvent<{ key: number; clearFilters?: () => void }>).detail;
      notice.replaceChildren(`Item ${missing} ${clearFilters ? 'is hidden by the search.' : 'was not found.'} `);
      if (!clearFilters) return;
      const clear = notice.appendChild(doc.createElement('button'));
      clear.type = 'button';
      clear.textContent = 'Clear the search and show it';
      clear.addEventListener('click', () => clearFilters());
    });
    button('Reveal', () => void element.revealItem(Number(key.value)));
    button('Copy link', () => log(element.getItemLink(Number(key.value))));
  },
});
