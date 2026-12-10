import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F14',
  title: 'Reduced-motion-aware timing',
  description:
    'Give users who prefer less motion more time and a stepped countdown.',
  expectedBehavior:
    'Under reduced motion the duration is multiplied by 1.5 and the countdown moves in 25% steps.',
  controls: [
    choice('mode', 'reducedMotion', 'always', ['auto', 'always', 'never']),
  ],
  code: "createToaster({ reducedMotion: 'always', reducedMotionDurationMultiplier: 1.5 });",
  run({ toast, region, button, log, create, store, toasterId, values }) {
    button('Show toast', () => {
      const mode = String(values.mode) as 'auto' | 'always' | 'never';
      create({
        id: toasterId,
        reducedMotion: mode,
        reducedMotionDurationMultiplier: 1.5,
      });
      region.setAttribute('progress', 'bar');
      const handle = toast('Saved', { duration: 4000 });
      log(
        `reduced: ${store.isReducedMotion()}, duration: ${store.find((t) => t.id === handle.id)?.duration} ms`,
      );
    });
  },
});
