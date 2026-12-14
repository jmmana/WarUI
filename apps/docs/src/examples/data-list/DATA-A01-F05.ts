import { check } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F05',
  title: 'Mutable array tracking',
  expected:
    'Observed pushes and edits appear automatically. With observation off, use refresh or refreshItem to reconcile changes.',
  controls: [check('observe', 'Automatic observation', true)],
  setup(list, values, log, button) {
    list.trackingMode = 'mutable';
    list.observeMutations = Boolean(values.observe);
    list.itemKey = 'id';
    list.textField = 'text';
    list.items = Array.from({ length: 10 }, (_, id) => ({
      id,
      text: `Message ${id + 1}`,
    }));
    let next = 10;
    button('Push message', () => {
      list.items.push({ id: next++, text: `New message ${next}` });
      log('Pushed into the existing array.');
    });
    button('Edit first message in place', () => {
      (list.items[0] as { text: string }).text += ' (edited)';
    });
    button('Call refresh()', () => list.refresh());
    button('Refresh first message only', () => list.refreshItem(0));
  },
});
