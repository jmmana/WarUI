import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A05-F08',
  'Tooltips and hover content',
  'Details appear on focus and hover.',
  {
    name: 'show-on-focus',
    label: 'Show on focus',
    type: 'checkbox',
    default: true,
  },
  { tooltip: 'Delivery takes three working days. Press Escape to dismiss.' },
  (panel, value, target) => {
    panel.showOnFocus = value === true;
  },
);
