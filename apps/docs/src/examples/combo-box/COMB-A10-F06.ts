import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F06',
  'Status colours with status message',
  'Status colours come with a text message, never colour alone.',
  [
    ['status', 'warning'],
    ['status-message', 'Shipping takes longer here.'],
  ],
  {
    actions: [
      [
        'success',
        (box) => {
          box.status = 'success';
          box.statusMessage = 'Available.';
        },
      ],
      [
        'warning',
        (box) => {
          box.status = 'warning';
          box.statusMessage = 'Shipping takes longer here.';
        },
      ],
      [
        'danger',
        (box) => {
          box.status = 'danger';
          box.statusMessage = 'Not available.';
        },
      ],
    ],
  },
);
