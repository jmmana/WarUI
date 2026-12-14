import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F17',
  title: 'Pseudo-localization stress mode',
  description: 'Accented, stretched labels expose layout limits.',
  expectedBehavior: 'Built-in labels get brackets, accents and extra length.',
  code: '<war-toaster pseudo></war-toaster>',
  run({ toast, region, button, log }) {
    button('Pseudo on', () => {
      region.setAttribute('pseudo', '');
      toast('Check the labels', { duration: 60000 });
      setTimeout(
        () =>
          log(
            region
              .shadowRoot!.querySelector('[part=close]')!
              .getAttribute('aria-label')!,
          ),
        80,
      );
    });
    button('Pseudo off', () => region.removeAttribute('pseudo'));
  },
});
