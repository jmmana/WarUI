import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F02',
  title: 'Interpolated message templates',
  description: 'Templates take named placeholders such as {title}.',
  expectedBehavior:
    'The close button name follows the template, with the title where the translator put it.',
  code: "region.messages = { toastCloseWithTitle: '{title}: cerrar' };",
  run({ toast, region, button, log }) {
    button('Show', () => {
      Object.assign(region, {
        messages: { toastCloseWithTitle: '{title}: cerrar' },
      });
      toast('Upload complete', { duration: 8000 });
      setTimeout(() => {
        log(
          region
            .shadowRoot!.querySelector('[part=close]')!
            .getAttribute('aria-label')!,
        );
      }, 80);
    });
  },
});
