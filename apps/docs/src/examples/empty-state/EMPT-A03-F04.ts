import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A03-F04',
  'Suggestions',
  'Enter a search alternative and activate it to see the typed action.',
  {
    name: 'suggestion',
    label: 'Suggestion',
    type: 'text',
    default: 'Invoices',
  },
  { type: 'no-results' },
  '',
  (el, value) => {
    state(el).suggestions = [String(value)];
  },
);
