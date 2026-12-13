import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F08',
  title: 'Type-ahead search to focus matching items',
  expected:
    'Typing moves the active item to the next item whose label starts with the buffer. Repeating a character cycles; the buffer resets after the timeout.',
  controls: [
    choice('timeout', 'typeAheadTimeout', '500', ['200', '500', '1500']),
    choice('mode', 'matching', 'startsWith', ['startsWith', 'contains']),
    choice('fold', 'Diacritics folding', 'on', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.a11y = {
      label: 'Countries',
      typeAheadTimeout: Number(values.timeout),
      typeAheadMode: values.mode as 'startsWith',
      typeAheadFold: values.fold !== 'off',
    };
    element.addEventListener('war-type-ahead-match', (event) =>
      log(`match ${String((event as CustomEvent).detail.buffer)}`),
    );
    const names = [
      'Sweden',
      'Spain',
      'Switzerland',
      'Norway',
      'Åland',
      'Austria',
    ];
    element.data = Array.from({ length: 250 }, (_, id) => ({
      id,
      name: names[id % names.length] + (id >= names.length ? ` ${id}` : ''),
    }));
  },
});
