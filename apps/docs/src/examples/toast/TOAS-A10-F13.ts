import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F13',
  title: 'Form validation integration recipe',
  description: 'Show one toast per failed field.',
  expectedBehavior:
    'Each invalid field gets one toast; fixing it clears the toast.',
  code: 'toast.error(message, { id: `field-${name}` });',
  run({ toast, region, button, log }) {
    const fields = ['email', 'name'];
    for (const field of fields)
      button(`Invalid ${field}`, () =>
        toast.error(`${field} is required`, {
          id: `field-${field}`,
          duration: 60000,
        }),
      );
    for (const field of fields)
      button(`Fix ${field}`, () => {
        const done = toast.getAll().find((t) => t.id === `field-${field}`);
        done ? toast.dismiss(done.id) : log(`${field} had no toast`);
      });
  },
});
