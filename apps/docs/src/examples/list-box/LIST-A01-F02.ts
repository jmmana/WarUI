import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A01-F02',
  'Option groups and headers',
  'Options sit under labelled group headers that open and close on click.',
  {
    attributes: [
      ['label', 'Fruit by family'],
      ['group-field', 'family'],
    ],
    setup: ({ s, button }) => {
      s.groupTemplate = (name, count) => `${name} (${count})`;
      button('Toggle Stone', () => s.toggleGroup('Stone'));
    },
    code: "s.groupTemplate = (name, count) => `${name} (${count})`;\nbutton('Toggle Stone', () => s.toggleGroup('Stone'));",
  },
);
