import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F13',
  title: 'In-place content and type update',
  description:
    'update() changes message, description and type without a new toast.',
  expectedBehavior:
    'The same toast changes text and color; no second toast appears.',
  code: "const t = toast('Uploading');\nt.update({ message: 'Done', type: 'success' });",
  run({ toast, button }) {
    button('Start', () => {
      const t = toast('Step 1 of 2', { duration: 0 });
      setTimeout(
        () =>
          t.update({
            message: 'Step 2 of 2',
            description: 'Almost there',
            type: 'info',
          }),
        1200,
      );
      setTimeout(
        () => t.update({ message: 'Done', type: 'success', duration: 3000 }),
        2400,
      );
    });
  },
});
