import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F09',
  title: 'Hidden-Count Counter Badge',
  description: 'Show how many toasts are waiting.',
  expectedBehavior: 'The counter updates live; above the maximum it reads 5+.',
  code: '<war-toaster max-visible="2" counter-max="5"></war-toaster>',
  run({ toast, store, region, button }) {
    store.configure({ maxVisible: 2 });
    region.setAttribute('counter-max', '5');
    button('Add 3', () => {
      for (let n = 1; n <= 3; n++) toast('Queued work', { duration: 0 });
    });
    button('Close one', () => {
      const first = store.getAll()[0];
      if (first) toast.dismiss(first.id);
    });
  },
});
