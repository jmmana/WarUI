import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A03-F07',
  'Filter chips and facets',
  'Facet chips narrow the list.',
  {
    attributes: [['label', 'Facets']],
    setup: ({ s }) => {
      s.facets = [
        { field: 'color', label: 'Colour' },
        { field: 'family', label: 'Family' },
      ];
    },
    code: "s.facets = [{ field: 'color', label: 'Colour' }, { field: 'family', label: 'Family' }];",
  },
);
