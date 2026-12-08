import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A03-F08',
  'Search and suggestions action',
  'Suggestions appear while typing and recent submissions come first.',
  {
    attributes: [
      ['label', 'City'],
      ['recent', true],
      ['action-label', 'Search'],
    ],
    setup: ({ g, log }) => {
      g.suggestions = [
        'Bogotá',
        'Medellín',
        'Cali',
        'Cartagena',
        'Barranquilla',
      ];
      g.onSubmit = (values) => log(`searched ${values.value}`);
    },
    code: "g.suggestions = ['Bogot\u00e1', 'Medell\u00edn', 'Cali', 'Cartagena', 'Barranquilla'];\ng.onSubmit = (values) => log(`searched ${values.value}`);",
  },
);
