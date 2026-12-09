import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F02',
  title: 'Logical, RTL-Aware and Extended Positions',
  description: 'Positions follow the writing direction, with middle rows too.',
  expectedBehavior:
    'In right-to-left, start and end swap sides. Middle positions are vertically centred.',
  code: '<war-toaster position="middle-end" dir="rtl"></war-toaster>',
  run({ toast, region, button }) {
    button('Show toast', () =>
      toast('Start and end follow dir', { duration: 0 }),
    );
    for (const position of ['middle-start', 'middle-center', 'middle-end'])
      button(position, () => region.setAttribute('position', position));
    button('Toggle RTL', () =>
      region.setAttribute(
        'dir',
        region.getAttribute('dir') === 'rtl' ? 'ltr' : 'rtl',
      ),
    );
  },
});
