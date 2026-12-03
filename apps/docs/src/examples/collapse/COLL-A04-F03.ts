import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A04-F03',
  'Persisted state',
  'Open the panel, then reload to verify its state is remembered.',
  {
    name: 'persist-key',
    label: 'Storage key',
    type: 'text',
    default: 'demo-a04',
  },
  {},
);
