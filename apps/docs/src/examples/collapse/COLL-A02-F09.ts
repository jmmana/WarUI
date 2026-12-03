import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A02-F09',
  'Custom disclosure icons',
  'Change open icon and try the native trigger. Header actions remain independent.',
  { name: 'open', label: 'Open icon', type: 'text', default: '▾' },
  {},
  (panel, value) => {
    panel.openIcon = String(value);
    panel.closeIcon = '▸';
  },
);
