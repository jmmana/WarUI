import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A02-F06',
  'Header status badges',
  'Change status label and try the native trigger. Header actions remain independent.',
  { name: 'status', label: 'Status label', type: 'text', default: 'Complete' },
  {},
  (panel, value) => {
    panel.status = String(value);
  },
);
