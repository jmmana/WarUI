import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A04-F06',
  title: 'Active and inactive looks',
  description:
    'The inactive window differs by title weight, slant and elevation, not colour alone.',
  expected: 'Click between the two windows.',
  windows: [
    { heading: 'Ledger', x: '20', y: '20' },
    { heading: 'Invoices', x: '220', y: '90' },
  ],
});
