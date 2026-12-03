import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A01-F01',
  'Toggle the panel',
  'Activate the disclosure or set its starting expanded state.',
  { name: 'start-open', label: 'Start open', type: 'checkbox', default: false },
  {},
  (panel, value) => {
    panel.open = value === true;
  },
);
