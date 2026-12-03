import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A02-F08',
  'Maximum text width',
  'Change the line length of the supporting message.',
  {
    name: 'max-width',
    label: 'Characters per line',
    type: 'number',
    default: 30,
    min: 12,
    max: 100,
  },
  {
    title: 'No data',
    description:
      'Long supporting text wraps at the configured width for comfortable reading.',
  },
);
