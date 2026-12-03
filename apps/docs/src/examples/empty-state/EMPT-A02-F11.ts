import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A02-F11',
  'Loading placeholder',
  'Change the delay before the skeleton appears while loading.',
  {
    name: 'delay',
    label: 'Skeleton delay in milliseconds',
    type: 'number',
    default: 300,
    min: 0,
    max: 5000,
  },
  { type: 'first-use', loading: '' },
);
