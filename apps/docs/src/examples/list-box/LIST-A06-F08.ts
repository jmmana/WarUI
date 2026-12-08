import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A06-F08',
  'Colour and swatch list',
  'Pick a colour from a swatch list.',
  {
    attributes: [
      ['label', 'Accent'],
      ['preset', 'swatches'],
      ['value', 'teal'],
    ],
    setup: ({ s }) => {
      s.items = [
        { value: 'teal', text: 'Teal', color: 'teal' },
        { value: 'plum', text: 'Plum', color: 'plum' },
        { value: 'gold', text: 'Gold', color: 'goldenrod' },
      ];
    },
    code: "s.items = [{ value: 'teal', text: 'Teal', color: 'teal' }, { value: 'plum', text: 'Plum', color: 'plum' }, { value: 'gold', text: 'Gold', color: 'goldenrod' }];",
  },
);
