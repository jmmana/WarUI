import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F16',
  title: 'Multiple Simultaneous Named Toasters',
  description: 'Send toasts to different regions.',
  expectedBehavior:
    'Each toast lands in its own region with its own queue and limit.',
  code: '<war-toaster toaster-id="chat" position="top-start"></war-toaster>\nconst chat = toastFor(\'chat\');',
  run({ toast, create, region, button }) {
    const side = region.ownerDocument.createElement('war-toaster');
    side.setAttribute(
      'toaster-id',
      `${region.getAttribute('toaster-id')}-side`,
    );
    side.setAttribute('position', 'top-start');
    region.after(side);
    const other = create({
      id: `${region.getAttribute('toaster-id')}-side`,
      maxVisible: 1,
    });
    button('Default region', () => toast('Default region', { duration: 5000 }));
    button('Side region', () => other.show('Side region', { duration: 5000 }));
  },
});
