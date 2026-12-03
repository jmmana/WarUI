import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A07-F11',
  'Pseudo-locale preview',
  'Expand and mark built-in copy and mirror the layout.',
  { name: 'pseudo', label: 'Pseudo-locale', type: 'checkbox', default: true },
  { type: 'first-use', illustration: 'no-data' },
  '',
  (el, value) => {
    state(el).pseudoLocale = value === true;
  },
);
