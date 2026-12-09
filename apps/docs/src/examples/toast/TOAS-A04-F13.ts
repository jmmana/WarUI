import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F13',
  title: 'Countdown Variants & Paused-State Styling',
  description: 'Choose a bar, a ring or the seconds left.',
  expectedBehavior:
    'Each button changes the indicator live. While paused it carries data-paused and fades.',
  code: "toaster.progress = 'ring'; // bar | ring | text | none",
  run({ toast, region, button }) {
    for (const variant of ['bar', 'ring', 'text', 'none'])
      button(variant, () => region.setAttribute('progress', variant));
    button('Show toast', () => toast('Countdown', { duration: 12000 }));
  },
});
