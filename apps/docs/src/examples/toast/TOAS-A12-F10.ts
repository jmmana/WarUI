import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F10',
  title: 'Filtering and grouping in the notification centre',
  description: 'Filter by type and group by type or day.',
  expectedBehavior:
    'The select filters the list; group-by adds headings between groups.',
  controls: [choice('groupBy', 'groupBy', 'type', ['none', 'day', 'type'])],
  code: '<war-toast-center group-by="type"></war-toast-center>',
  run({ toast, button, create, toasterId, region, values }) {
    create({ id: toasterId, history: true });
    const center = region.ownerDocument.createElement('war-toast-center');
    center.setAttribute('toaster-id', toasterId);
    center.setAttribute('group-by', String(values.groupBy));
    region.before(center);
    button('Add mixed', () => {
      for (const type of ['info', 'error', 'success', 'info'])
        toast(type, { type }).dismiss();
    });
  },
});
