import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A03-F12',
  'Typed action event',
  'Change the event context and activate the preset action.',
  {
    name: 'context',
    label: 'Event context',
    type: 'text',
    default: 'Personal workspace',
  },
  { type: 'first-use' },
  '',
  (el, value) => {
    state(el).actionContext = value;
  },
);
