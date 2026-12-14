import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F12',
  title: 'Loading type with spinner',
  description: 'A loading toast spins its icon and stays until updated.',
  expectedBehavior:
    'The icon spins (unless reduced motion is on) and the toast turns into a success one after 2 seconds.',
  code: "const t = toast.loading('Saving...');\nt.update({ type: 'success', message: 'Saved', duration: 3000 });",
  run({ toast, button }) {
    button('Save', () => {
      const t = toast.loading('Saving...', { duration: 0 });
      setTimeout(
        () => t.update({ type: 'success', message: 'Saved', duration: 3000 }),
        2000,
      );
    });
  },
});
