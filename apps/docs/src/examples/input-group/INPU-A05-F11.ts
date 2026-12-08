import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A05-F11',
  'Address and location search',
  'A provider suggests addresses that fill every part.',
  {
    attributes: [
      ['label', 'Address (type "main")'],
      ['pattern', 'address'],
    ],
    setup: ({ g }) => {
      const places = [
        { street: '10 Main St', city: 'Springfield', zip: '01101' },
        { street: '22 Main Ave', city: 'Salem', zip: '97301' },
      ];
      g.provider = async (query) =>
        places
          .filter((p) => p.street.toLowerCase().includes(query.toLowerCase()))
          .map((p) => ({ label: `${p.street}, ${p.city}`, values: p }));
    },
    code: "const places = [{ street: '10 Main St', city: 'Springfield', zip: '01101' }, { street: '22 Main Ave', city: 'Salem', zip: '97301' }];\ng.provider = async (query) => places.filter((p) => p.street.toLowerCase().includes(query.toLowerCase())).map((p) => ({ label: `${p.street}, ${p.city}`, values: p }));",
  },
);
