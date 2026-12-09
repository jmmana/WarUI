import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F13',
  title: 'Slot class hooks (classNames map)',
  description: 'Add your class names to each slot.',
  expectedBehavior: 'The log lists the classes applied to the toast parts.',
  code: "toaster.classNames = { toast: 'my-toast', title: 'my-title' };",
  run({ toast, region, button, log }) {
    (region as HTMLElement & { classNames: object }).classNames = {
      toast: 'my-toast',
      title: 'my-title',
      close: 'my-close',
    };
    button('Show toast', () => {
      toast('Hooked', { duration: 5000 });
      setTimeout(
        () =>
          log(
            [...region.shadowRoot!.querySelectorAll('[class*=my-]')]
              .map((el) => el.className)
              .join(', '),
          ),
        200,
      );
    });
  },
});
