import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A02-F01',
  'Header title and subtitle',
  'Change header title and try the native trigger. Header actions remain independent.',
  {
    name: 'title',
    label: 'Header title',
    type: 'text',
    default: 'Billing details',
  },
  { subtitle: 'Review the latest invoice' },
  (panel, value) => {
    panel.header = String(value);
  },
);
