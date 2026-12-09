import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F02',
  title: 'Transition Presets: Slide, Fade, Scale, None',
  description: 'Pick slide, fade, scale or no motion.',
  expectedBehavior: 'Each button shows that preset.',
  code: "toaster.transition = 'scale';",
  run({ toast, region, button }) {
    for (const value of ['slide', 'fade', 'scale', 'none'])
      button(value, () => {
        region.setAttribute('transition', value);
        toast(`transition: ${value}`, { duration: 2500 });
      });
  },
});
