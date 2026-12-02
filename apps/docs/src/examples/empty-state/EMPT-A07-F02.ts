import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A07-F02',
  'Translated messages',
  'Replace the welcome string through the component catalog.',
  {
    name: 'welcome',
    label: 'Translated welcome',
    type: 'text',
    default: 'Bienvenida personalizada',
  },
  { type: 'first-use', locale: 'es' },
  '',
  (el, value) => {
    state(el).setMessages({ welcome: String(value) });
  },
);
