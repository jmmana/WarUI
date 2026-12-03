import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A03-F02',
  'Import and sample data',
  'Enable file selection, drag-and-drop and the sample action. The component emits an event.',
  { name: 'enabled', label: 'Enable import', type: 'checkbox', default: true },
  { type: 'first-use' },
  '',
  (el, value) => {
    state(el).importEnabled = value === true;
  },
);
