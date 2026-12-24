import { dataviewExample } from '../../lib/data-view-example.js';
import { getEmployees, setTable } from '../../lib/data-view-state-demo.js';

const KEY = 'war-data-view-views:demo-f16';
const PRESETS = [
  { id: 'pay', name: 'Highest pay', createdAt: 1, state: { v: 1, sort: [{ field: 'salary', direction: 'desc' }] } },
  { id: 'design', name: 'Design team', createdAt: 2, state: { v: 1, filters: { search: 'Design', facets: {} } } },
];

export default dataviewExample({
  id: 'DATA-A12-F16',
  title: 'Named Saved Views',
  expected:
    'Choosing a view in the menu applies it. A change afterwards reads "(modified)", with Save and Revert in the menu. Views can be saved under a name, renamed, made the default and, after a question, deleted. Arrows move in the menu and Escape closes it.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element) {
    setTable(element, getEmployees(40));
    element.searchable = true;
    if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(PRESETS));
    const menu = element.ownerDocument.createElement('div');
    element.before(menu);
    element.stateOptions = { savedViews: { key: 'demo-f16', menu } };
  },
});
