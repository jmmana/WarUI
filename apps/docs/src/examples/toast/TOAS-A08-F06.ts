import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F06',
  title: 'Localized overflow counter',
  description: 'The waiting counter follows plural rules.',
  expectedBehavior:
    'With one toast waiting it reads singular; with more, plural.',
  code: "region.messages = { toastQueued: { type: 'plural', argument: 'count', variants: { one: '# m\u00e1s', other: '# m\u00e1s en espera' } } };",
  run({ toast, region, button, log }) {
    region.setAttribute('max-visible', '1');
    Object.assign(region, {
      messages: {
        toastQueued: {
          type: 'plural',
          argument: 'count',
          variants: { one: '# toast waits', other: '# toasts wait' },
        },
      },
    });
    button('Add toast', () => {
      toast('Item', { duration: 60000 });
      setTimeout(
        () =>
          log(
            region.shadowRoot!.querySelector('[part=queued]')?.textContent ??
              'nothing waiting',
          ),
        80,
      );
    });
  },
});
