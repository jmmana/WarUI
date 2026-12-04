import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A03-F11',
  'Undo recent removal',
  'Set how long Undo stays available to request reversal of a host operation.',
  {
    name: 'undo',
    label: 'Undo window in milliseconds',
    type: 'number',
    default: 5000,
    min: 0,
    max: 10000,
  },
  { type: 'completed' },
);
