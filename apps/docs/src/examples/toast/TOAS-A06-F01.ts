import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F01',
  title: 'Default Enter and Exit Animation',
  description: 'Toasts animate in and out by default.',
  expectedBehavior:
    'The toast slides in from its edge and leaves the same way.',
  code: "toast('Saved');",
  run({ toast, button }) {
    button('Show toast', () => toast.success('Saved', { duration: 3000 }));
  },
});
