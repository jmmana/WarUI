import { check, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F09',
  title: 'GPU-friendly transform-only motion',
  description: 'Built-in motion changes only transform and opacity.',
  expectedBehavior:
    'Burst toasts to see motion. With the hint on, elements promoted for the animation are outlined and the outline disappears afterwards.',
  controls: [check('layers', 'Show compositing layers hint', true)],
  code: '/* --war-toast-will-change: transform, opacity (only while entering or exiting) */',
  run({ toast, button, log, region, values }) {
    if (values.layers) region.setAttribute('show-layers', '');
    else region.removeAttribute('show-layers');
    button('Burst toasts', () => {
      for (let i = 1; i <= 5; i += 1) toast(`Burst ${i}`, { duration: 1500 });
    });
    button('Animated properties', () =>
      log(
        'transition: opacity, translate, scale; will-change: transform, opacity during enter and exit only',
      ),
    );
  },
});
