import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { html } from 'lit';

const people = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Contact ${i + 1}`,
    email: `contact${i + 1}@example.test`,
  }));
void html;

export default datalistExample({
  id: 'DATA-A02-F17',
  title: 'Controlled and uncontrolled layout state',
  expected:
    'Uncontrolled layout and density persist through the storage adapter; a controlled layout only reports requests.',
  controls: [
    check('controlled', 'Controlled layout', false),
    check('persist', 'Persist state', true),
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(6);
    list.layoutToggle = { options: ['list', 'grid'] };
    if (values.controlled) list.layout = 'list';
    else list.defaultLayout = 'list';
    if (values.persist) list.stateStorage = { key: 'war-data-list-demo' };
    list.addEventListener('stateRestored', () => log('state restored'));
    list.addEventListener('layoutChange', (event) =>
      log(`layout ${(event as CustomEvent<{ layout: string }>).detail.layout}`),
    );
    button('Compact', () => list.setDensity('compact'));
    button('Spacious', () => list.setDensity('spacious'));
  },
});
