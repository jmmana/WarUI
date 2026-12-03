import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A04-F06',
  'Route context',
  'Select the current route to use its registered empty-state copy.',
  choice('context', 'Context', 'inbox', ['inbox', 'archive']),
  {},
  '',
  (el, value) => {
    state(el).registerPreset('inbox', { title: 'Inbox is empty' });
    state(el).registerPreset('archive', { title: 'Nothing archived' });
    state(el).context = String(value);
  },
);
