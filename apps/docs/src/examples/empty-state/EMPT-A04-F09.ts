import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A04-F09',
  'Reset a dismissed tip',
  'Dismiss the tip, then toggle reset to clear its stored preference.',
  { name: 'reset', label: 'Reset dismissal', type: 'checkbox', default: false },
  { type: 'first-use', dismissible: '', 'persist-key': 'empt-a04-demo' },
  '',
  (el, value) => {
    if (value === true)
      void state(el).updateComplete.then(() => state(el).resetDismissal());
  },
);
