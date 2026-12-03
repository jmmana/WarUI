import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A04-F02',
  'Bind to a list',
  'Simulate a list publishing its current collection through its bound ID.',
  {
    name: 'count',
    label: 'List item count',
    type: 'number',
    default: 0,
    min: 0,
    max: 10,
  },
  { type: 'first-use' },
  '',
  (el, value) => {
    const list = el.ownerDocument.createElement('ul');
    list.id = 'empt-list-demo';
    void state(el).updateComplete.then(() => {
      el.before(list);
      const items = Array.from({ length: Number(value) }, (_, i) => i + 1);
      for (const item of items) {
        const row = el.ownerDocument.createElement('li');
        row.textContent = String(item);
        list.append(row);
      }
      state(el).for = list.id;
      return state(el).updateComplete.then(() => {
        list.dispatchEvent(
          new CustomEvent('war-empty-state-data', { detail: { items } }),
        );
      });
    });
  },
);
