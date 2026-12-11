import { check, choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F18',
  title: 'Focus not obscured by toasts',
  description: 'The region moves away from the focused element.',
  expectedBehavior:
    'Tab to the button under the toast region: the region flips, offsets or collapses, and the event is logged.',
  controls: [
    check('avoid', 'avoidFocusObscuring', true),
    choice('strategy', 'obscureStrategy', 'reposition', [
      'reposition',
      'collapse',
      'offset',
    ]),
    choice('placement', 'placement', 'bottom-end', [
      'bottom-end',
      'bottom-start',
      'top-end',
    ]),
  ],
  code: "toaster.avoidFocusObscuring = true;\ntoaster.obscureStrategy = 'reposition';",
  run({ toast, button, log, region, values }) {
    const toaster = region as unknown as {
      avoidFocusObscuring: boolean;
      obscureStrategy: string;
      position: string;
    };
    toaster.avoidFocusObscuring = Boolean(values.avoid);
    toaster.obscureStrategy = String(values.strategy);
    toaster.position = String(values.placement);
    region.addEventListener('war-toaster-obscure-avoided', (event) =>
      log(
        `obscure avoided: ${(event as CustomEvent<{ strategy: string }>).detail.strategy}`,
      ),
    );
    button('Show toasts', () => {
      for (let i = 1; i <= 3; i += 1) toast(`Toast ${i}`, { duration: 0 });
    });
    button('Focus me (under the region)', () => log('focused'));
  },
});
