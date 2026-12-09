import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A13-F19',
  'Progressive Enhancement from Native Markup',
  'Native option children written in HTML become the options.',
  [],
  {
    options: [],
    setup: (box) => {
      for (const [value, label] of [
        ['ar', 'Argentina'],
        ['cl', 'Chile'],
      ]) {
        const option = box.ownerDocument.createElement('option');
        option.value = value!;
        option.textContent = label!;
        box.append(option);
      }
    },
  },
);
