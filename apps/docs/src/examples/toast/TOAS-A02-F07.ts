import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F07',
  title: 'Inline links in content',
  description: 'Pass a Node as description to include links.',
  expectedBehavior:
    'The link inside the toast is clickable and does not close the toast by itself.',
  code: "const link = document.createElement('a');\nlink.href = '#changelog';\nlink.textContent = 'See what changed';\ntoast.info('Updated', { description: link });",
  run({ toast, button }) {
    button('Toast with link', () => {
      const link = document.createElement('a');
      link.href = '#changelog';
      link.textContent = 'See what changed';
      toast.info('Updated to 2.0', { description: link, duration: 8000 });
    });
  },
});
