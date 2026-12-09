import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F08',
  title: 'Collapsed and Expanded Stack Modes',
  description: 'Overlap toasts until the reader looks.',
  expectedBehavior:
    'Toasts are piled with edges showing; hover or focus fans them out.',
  code: '<war-toaster collapsed></war-toaster>',
  run({ toast, region, button }) {
    region.setAttribute('collapsed', '');
    button('Add 3', () => {
      for (let n = 1; n <= 3; n++) toast(`Toast ${n}`, { duration: 0 });
    });
  },
});
