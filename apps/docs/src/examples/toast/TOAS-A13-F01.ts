import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F01',
  title: 'Typed configuration options',
  description: 'Options are typed, so mistakes fail at compile time.',
  expectedBehavior: 'Unknown option names are rejected by the compiler.',
  code: "toast('Saved', { duration: 3000, type: 'success' });",
  run({ toast, region, button, log }) {
    button('Typed call', () => {
      const handle = toast('Saved', { duration: 3000, type: 'success' });
      log(`type=${toast.getAll().find((t) => t.id === handle.id)?.type}`);
    });
  },
});
