import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F06',
  title: 'No focus stealing by default',
  description: 'A new toast leaves focus where it is.',
  expectedBehavior:
    'Keep typing: focus stays in the field after the toast appears.',
  code: "toast('Autosaved');",
  run({ toast, region, button, log }) {
    const field = region.ownerDocument.createElement('input');
    field.setAttribute('aria-label', 'Keep typing');
    region.before(field);
    button('Show in 2 s', () => {
      field.focus();
      setTimeout(() => {
        toast('Autosaved');
        setTimeout(
          () => log(`focus still in field: ${field.matches(':focus')}`),
          200,
        );
      }, 2000);
    });
  },
});
