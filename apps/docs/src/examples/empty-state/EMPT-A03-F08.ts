import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A03-F08',
  'Contact support',
  'Activate the support action to hand the supplied context to the host.',
  {
    name: 'context',
    label: 'Support context',
    type: 'text',
    default: 'Loading invoices',
  },
  { type: 'error' },
  '',
  (el, value) => {
    state(el).support = 'Contact support';
    state(el).actionContext = value;
  },
);
