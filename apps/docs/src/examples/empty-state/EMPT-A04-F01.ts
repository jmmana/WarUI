import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A04-F01',
  'Collection visibility',
  'Change the item count to see the view hide when records are present.',
  {
    name: 'count',
    label: 'Item count',
    type: 'number',
    default: 0,
    min: 0,
    max: 10,
  },
  { 'auto-show': '' },
  '',
  (el, value) => {
    state(el).items = Array.from({ length: Number(value) });
  },
);
