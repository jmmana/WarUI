import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A07-F10',
  'Locale-aware sorting',
  'Compare ordering of accented alternatives in Swedish and English.',
  choice('locale', 'Locale', 'sv', ['en', 'sv']),
  { type: 'no-results' },
  '',
  (el, value) => {
    state(el).locale = String(value);
    state(el).collator = {};
    state(el).suggestions = ['Örebro', 'Åre', 'Zebra'];
  },
);
