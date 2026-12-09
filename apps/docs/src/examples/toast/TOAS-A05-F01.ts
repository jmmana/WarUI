import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F01',
  title: 'Six-Position Viewport Placement',
  description: 'Place the region in six positions.',
  expectedBehavior:
    'Visible toasts move with the region at once; centre positions are centred.',
  code: "toaster.position = 'top-center';",
  run({ toast, region, button }) {
    button('Show toast', () => toast('Here I am', { duration: 0 }));
    for (const position of [
      'top-start',
      'top-center',
      'top-end',
      'bottom-start',
      'bottom-center',
      'bottom-end',
    ])
      button(position, () => region.setAttribute('position', position));
  },
});
