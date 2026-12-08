import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A04-F03',
  'Dual list transfer',
  'Move options between a source and a target list.',
  {
    attributes: [
      ['label', 'Available'],
      ['multiple', true],
      ['id', 'lb-source'],
      ['transfer-to', 'lb-target'],
    ],
    setup: ({ s, button, make }) => {
      const target = make({
        id: 'lb-target',
        label: 'Chosen',
        multiple: '',
        'transfer-to': 'lb-source',
      });
      target.items = [];
      button('Move Apple', () => {
        s.value = ['apple'];
        s.transfer();
      });
    },
    code: "const target = make({ id: 'lb-target', label: 'Chosen', multiple: '', 'transfer-to': 'lb-source' });\ntarget.items = [];\nbutton('Move Apple', () => { s.value = ['apple']; s.transfer(); });",
  },
);
