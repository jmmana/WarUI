import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A04-F12',
  'Interaction hook',
  'Activate an action to see the plain interaction payload, without sending data.',
  {
    name: 'context',
    label: 'Private host context',
    type: 'text',
    default: 'Workspace 1',
  },
  { type: 'first-use' },
  '',
  (el, value) => {
    state(el).actionContext = value;
    el.addEventListener('war-interaction', (event) => {
      const result = el.nextElementSibling;
      if (result && event instanceof CustomEvent)
        result.textContent = JSON.stringify(event.detail);
    });
  },
);
