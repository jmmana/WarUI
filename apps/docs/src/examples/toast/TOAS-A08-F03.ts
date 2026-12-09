import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F03',
  title: 'Localized notifications region label',
  description: 'The landmark name comes from the messages.',
  expectedBehavior: 'The region landmark takes the translated name.',
  code: "region.messages = { toastRegion: 'Benachrichtigungen' };",
  run({ toast, region, button, log }) {
    button('Translate region', () => {
      Object.assign(region, {
        messages: { toastRegion: 'Benachrichtigungen' },
      });
      toast('Hallo', { duration: 8000 });
      setTimeout(
        () =>
          log(
            region
              .shadowRoot!.querySelector('[part=region]')!
              .getAttribute('aria-label')!,
          ),
        80,
      );
    });
  },
});
