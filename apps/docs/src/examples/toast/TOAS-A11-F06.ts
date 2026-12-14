import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F06',
  title: 'Compositor-only animations with will-change hygiene',
  description: 'will-change exists only while a toast is entering or leaving.',
  expectedBehavior:
    'The count of promoted elements rises during animation and returns to zero afterwards.',

  code: '/* will-change: transform, opacity -- only on [data-state=entering|exiting] */',
  run({ toast, button, log, region }) {
    const promoted = () =>
      [
        ...region.shadowRoot!.querySelectorAll<HTMLElement>('[data-state]'),
      ].filter((e) => getComputedStyle(e).willChange !== 'auto').length;
    button('Burst and watch', () => {
      for (let i = 1; i <= 4; i += 1) toast(`Burst ${i}`, { duration: 600 });
      const timer = setInterval(
        () => log(`promoted layers: ${promoted()}`),
        200,
      );
      setTimeout(() => clearInterval(timer), 2200);
    });
  },
});
