import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A04-F07',
  'Preset registry',
  'Change the custom copy registered under a local preset key.',
  {
    name: 'preset',
    label: 'Custom preset title',
    type: 'text',
    default: 'No open requests',
  },
  { context: 'requests' },
  '',
  (el, value) => {
    state(el).registerPreset('requests', {
      title: String(value),
      type: 'completed',
    });
  },
);
