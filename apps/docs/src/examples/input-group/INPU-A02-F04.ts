import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A02-F04',
  'Select and input combination',
  'A select and an input work as one field.',
  {
    attributes: [['label', 'Search in']],
    setup: ({ g }) => {
      g.inputs = [
        {
          name: 'scope',
          label: 'Scope',
          options: [
            { value: 'all', label: 'All' },
            { value: 'docs', label: 'Docs' },
          ],
        },
        { name: 'query', label: 'Query' },
      ];
    },
    code: "g.inputs = [{ name: 'scope', label: 'Scope', options: [{ value: 'all', label: 'All' }, { value: 'docs', label: 'Docs' }] }, { name: 'query', label: 'Query' }];",
  },
);
