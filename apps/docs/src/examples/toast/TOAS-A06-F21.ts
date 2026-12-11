import { check, choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F21',
  title: 'Custom transitions via keyframe hooks',
  description:
    'Register a named transition with enter, exit and reduced keyframes.',
  expectedBehavior:
    'After registering, toasts use the custom motion adapted to the direction. A layout property triggers a development warning.',
  controls: [
    check('use', 'Use registered transition', true),
    choice('position', 'Placement', 'top-end', [
      'top-end',
      'bottom-end',
      'bottom-start',
    ]),
  ],
  code: "registerToastTransition('tilt', {\\n  enter: (dir) => [{ transform: 'rotateX(-40deg)', opacity: 0 }, { transform: 'none', opacity: 1 }],\\n  exit: [{ opacity: 1 }, { opacity: 0 }],\\n  reduced: [{ opacity: 0 }, { opacity: 1 }],\\n});",
  run({ toast, button, log, region, values }) {
    const toaster = region as unknown as {
      transition: string;
      position: string;
    };
    button('Register tilt', async () => {
      const { registerToastTransition, configureWarToast } =
        await import('@warlockcode/warui');
      configureWarToast({
        warnings: (warning) => log(`${warning.code}: ${warning.message}`),
      });
      registerToastTransition('tilt', {
        enter: (direction) => [
          {
            transform: `perspective(400px) rotateX(${direction === 'up' ? -50 : 50}deg)`,
            opacity: 0,
          },
          { transform: 'none', opacity: 1 },
        ],
        exit: [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'scale(0.9)' },
        ],
        reduced: [{ opacity: 0 }, { opacity: 1 }],
      });
      registerToastTransition('bad-example', {
        enter: [{ width: '0px' }, { width: '100%' }],
        exit: [{ opacity: 1 }, { opacity: 0 }],
      });
      log('registered tilt (and bad-example, which warned)');
    });
    toaster.position = String(values.position);
    toaster.transition = values.use ? 'tilt' : 'slide';
    button('Fire toast', () => toast('Custom motion', { duration: 3000 }));
  },
});
