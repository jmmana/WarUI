import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A03-F05',
  'Guided checklist',
  'Mark the first step complete and compare it with an unfinished step.',
  {
    name: 'done',
    label: 'First step complete',
    type: 'checkbox',
    default: true,
  },
  { type: 'first-use' },
  '',
  (el, value) => {
    state(el).steps = [
      { label: 'Create an item', done: value === true },
      { label: 'Invite a teammate' },
    ];
  },
);
