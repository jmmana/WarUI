import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F06',
  'API reference generated from types',
  'apiReference lists the property names of the class and the public methods.',
  [],
  {
    setup: (f) => {
      f.options = [
        'Apple',
        'Banana',
        'Cherry',
        'Date',
        'Elderberry',
        'Fig',
        'Grape',
        'Honeydew',
      ];
    },
    actions: [
      [
        'Reference',
        (f) => {
          const r = f.apiReference();
          return {
            props: r.props.length,
            first: r.props.slice(0, 8),
            methods: r.methods,
          };
        },
      ],
    ],
  },
);
