import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A04-F04',
  'Filter-aware messaging',
  'Toggle the active filter flag to see the filtered wording.',
  {
    name: 'filtered',
    label: 'Filters active',
    type: 'checkbox',
    default: false,
  },
  { type: 'first-use' },
  '',
  (el, value) => {
    state(el).filtered = value === true;
  },
);
