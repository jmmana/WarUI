import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F09',
  'Custom toggle (dropdown) icon',
  'Replace the drop-down mark by attribute or slot.',
  [['toggle-icon', '⌄']],
  {
    actions: [
      [
        'Slot icon',
        (box) => {
          const icon = box.ownerDocument.createElement('span');
          icon.slot = 'toggle-icon';
          icon.textContent = '🔽';
          box.append(icon);
        },
      ],
    ],
  },
);
