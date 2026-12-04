import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A03-F06',
  'Help links',
  'Edit the help label and see how an external destination is marked.',
  {
    name: 'help',
    label: 'Help label',
    type: 'text',
    default: 'Read the guide',
  },
  { type: 'error' },
  '',
  (el, value) => {
    state(el).helpLinks = [
      { label: String(value), href: 'https://example.com/help' },
    ];
  },
);
