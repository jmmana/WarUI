import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A07-F08',
  'Runtime locale switching',
  'Change the locale after the element renders and observe the updated copy.',
  choice('locale', 'Locale', 'es-CO', ['en-US', 'es-CO', 'ar-EG']),
  { type: 'first-use' },
  '',
  (el, value) => {
    state(el).locale = 'en';
    void state(el).updateComplete.then(() => {
      state(el).locale = String(value);
    });
  },
);
