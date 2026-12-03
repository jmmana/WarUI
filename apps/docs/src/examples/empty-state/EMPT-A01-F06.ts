import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A01-F06',
  'First-use empty state',
  'Create item emits an action. Loading temporarily replaces the welcome message.',
  { name: 'loading', label: 'Loading', type: 'checkbox', default: false },
  { type: 'first-use' },
  '',
  (element, value) => {
    element.toggleAttribute('loading', value === true);
  },
);
