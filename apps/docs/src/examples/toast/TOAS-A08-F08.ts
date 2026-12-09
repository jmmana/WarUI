import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F08',
  title: 'Logical placement with automatic mirroring',
  description: 'Start and end positions mirror in right-to-left.',
  expectedBehavior: 'The same position lands on the opposite side under rtl.',
  code: '<war-toaster position="top-end" dir="rtl"></war-toaster>',
  run({ toast, region, button, log }) {
    region.setAttribute('position', 'top-end');
    toast('Placement', { duration: 60000 });
    for (const dir of ['ltr', 'rtl'])
      button(dir, () => {
        region.setAttribute('dir', dir);
        const side = () => {
          const box = region.getBoundingClientRect();
          return box.left + box.width / 2 <
            region.ownerDocument.defaultView!.innerWidth / 2
            ? 'left'
            : 'right';
        };
        setTimeout(() => log(`${dir}: toaster sits on the ${side()}`), 200);
      });
  },
});
