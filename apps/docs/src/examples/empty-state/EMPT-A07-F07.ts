import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A07-F07',
  'Plural-aware labels',
  'Change the filter count to see the singular or plural template.',
  {
    name: 'count',
    label: 'Filter count',
    type: 'number',
    default: 1,
    min: 0,
    max: 100,
  },
  { type: 'no-results' },
  '',
  (el, value) => {
    state(el).filterCount = Number(value);
    state(el).setMessages({
      clearCount: {
        type: 'plural',
        argument: 'count',
        variants: { one: 'Reset # filter', other: 'Reset # filters' },
      },
    });
  },
);
