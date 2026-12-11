import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F25',
  'Hydrate from URL and FormData',
  'WarSelect.valueFrom reads a selection from the query string.',
  {
    options: ['a', 'b', 'c'],
    attributes: [['multiple', true]],
    actions: {
      'Read ?tag=a&tag=c': (el) => {
        el.setValue(['a', 'c']);
      },
    },
  },
);
