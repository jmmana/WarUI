import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F13',
  'Lazy Label Resolution for ID-Only Values',
  'Only the id is stored; resolveLabels fetches the name to display.',
  [['default-value', 'u42']],
  {
    options: [],
    setup: (box) => {
      box.textField = 'name';
      box.resolveLabels = async (ids) => {
        await new Promise((done) => setTimeout(done, 500));
        return ids.map((id) => ({ name: `User ${String(id).slice(1)}` }));
      };
    },
  },
);
