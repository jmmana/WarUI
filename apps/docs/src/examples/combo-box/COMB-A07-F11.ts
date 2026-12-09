import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A07-F11',
  'Selection Change Announcements (Single and Multi)',
  'Selecting and removing values is announced in a polite live region; the button shows the last text.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
    actions: [
      [
        'Last announcement',
        (box) => box.shadowRoot?.querySelector('[part=status]')?.textContent,
      ],
    ],
  },
);
