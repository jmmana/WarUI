import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F05',
  title: 'Pluralized grouped counts',
  description: 'Counts of repeated toasts follow plural rules.',
  expectedBehavior: 'One repeat and many repeats read differently.',
  code: "region.messages = { toastRepeated: { type: 'plural', argument: 'count', variants: { one: '# vez', other: '# veces' } } };",
  run({ toast, region, button, log }) {
    Object.assign(region, {
      messages: {
        toastRepeated: {
          type: 'plural',
          argument: 'count',
          variants: { one: '# time', other: '# times in a row' },
        },
      },
    });
    button('Repeat', () => {
      toast('Saved', {
        dedupeKey: 'saved',
        dedupeStrategy: 'count',
        duration: 60000,
      });
      setTimeout(
        () =>
          log(
            region
              .shadowRoot!.querySelector('[part=count]')
              ?.getAttribute('aria-label') ?? 'first toast',
          ),
        80,
      );
    });
  },
});
