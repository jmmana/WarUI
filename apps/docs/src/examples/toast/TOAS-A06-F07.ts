import { check, choice, text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F07',
  title: 'Animated stack reordering',
  description: 'Siblings glide instead of jumping.',
  expectedBehavior:
    'Dismiss a middle toast or add one: the others move into place using transform only. With the toggle off they jump.',
  controls: [
    check('reorder', 'reorderTransition', true),
    text('duration', 'reorderDuration (ms)', '250'),
    choice('easing', 'reorderEasing', 'ease', [
      'ease',
      'linear',
      'ease-in-out',
    ]),
  ],
  code: 'toaster.reorderTransition = true;\ntoaster.reorderDuration = 250;',
  run({ toast, button, log, region, values, store }) {
    const toaster = region as unknown as {
      reorderTransition: boolean;
      reorderDuration: number;
      reorderEasing: string;
    };
    toaster.reorderTransition = Boolean(values.reorder);
    toaster.reorderDuration = Number(values.duration);
    toaster.reorderEasing = String(values.easing);
    button('Add toast', () =>
      toast(`Toast ${new Date().toLocaleTimeString()}`, { duration: 0 }),
    );
    button('Add four', () => {
      for (let i = 1; i <= 4; i += 1) toast(`Toast ${i}`, { duration: 0 });
    });
    button('Dismiss the oldest', () => {
      const first = [
        ...region.shadowRoot!.querySelectorAll<HTMLElement>('[data-toast-id]'),
      ][0];
      if (first) store.dismiss(first.dataset['toastId']!);
    });
  },
});
