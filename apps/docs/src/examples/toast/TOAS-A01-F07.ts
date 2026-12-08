import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F07',
  title: 'Custom IDs and upsert semantics',
  description: 'A second call with the same id updates the toast.',
  expectedBehavior: 'Repeated clicks keep one toast and change its text.',

  code: "toast('Saving 1', { id: 'save' });\ntoast('Saving 2', { id: 'save' });",
  run({ toast, button }) {
    let attempt = 0;
    button('Save', () => toast(`Saving, attempt ${++attempt}`, { id: 'save' }));
  },
});
