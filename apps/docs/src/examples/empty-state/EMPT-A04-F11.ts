import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A04-F11',
  'Imperative visibility',
  'Use the toggle to call show or hide on the component.',
  { name: 'visible', label: 'Show', type: 'checkbox', default: true },
  { type: 'first-use' },
  '',
  (el, value) => {
    if (value === true) state(el).show();
    else state(el).hide();
  },
);
