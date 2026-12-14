import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F10',
  title: 'Toast query helpers',
  description: 'Find toasts by type, text or id.',
  expectedBehavior: 'Queries return only the matching toasts.',
  code: "toast.getAll().filter((t) => t.type === 'error');",
  run({ toast, region, button, log }) {
    button('Add and query', () => {
      toast.error('Disk full', { duration: 60000 });
      toast.success('Saved', { duration: 60000 });
      const errors = toast.getAll().filter((t) => t.type === 'error');
      log(`errors: ${errors.length}, all: ${toast.getAll().length}`);
      log(`first error text: ${String(errors[0]?.message)}`);
    });
  },
});
