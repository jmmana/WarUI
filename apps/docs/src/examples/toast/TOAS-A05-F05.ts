import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F05',
  title: 'Stack Ordering: Newest on Top or Bottom',
  description: 'Choose where the newest toast goes.',
  expectedBehavior:
    'auto puts it at the anchored edge; the other values force top or bottom.',
  code: '<war-toaster stack-order="newest-top"></war-toaster>',
  run({ toast, region, button }) {
    let n = 0;
    button('Add toast', () => toast(`Toast ${++n}`, { duration: 15000 }));
    for (const order of ['auto', 'newest-top', 'newest-bottom'])
      button(order, () => region.setAttribute('stack-order', order));
  },
});
