import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A01-F03',
  'Height animation',
  'Change duration and open or close the panel to observe auto-height motion.',
  {
    name: 'duration',
    label: 'Milliseconds',
    type: 'number',
    default: 250,
    min: 0,
    max: 1000,
  },
  { animation: 'height' },
);
