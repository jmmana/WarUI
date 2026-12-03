import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A03-F01',
  'Create permission',
  'Toggle create permission and see the reason when creation is blocked.',
  { name: 'allowed', label: 'Can create', type: 'checkbox', default: true },
  {
    type: 'first-use',
    'create-denied': 'disable',
    'create-reason': 'Ask your administrator.',
  },
  '',
  (el, value) => {
    state(el).canCreate = value === true;
  },
);
