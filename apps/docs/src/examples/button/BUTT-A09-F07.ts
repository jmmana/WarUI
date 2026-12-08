import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, pending, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F07',
  title: 'Pluggable i18n provider',
  description:
    'A provider with only t() redirects string lookups; scoped providers beat the global one.',
  expectedBehavior:
    'The loading announcement uses the provider text; keys it does not know fall back to English.',
  markup: `<war-button>Pay</war-button>`,
  setup(stage, log) {
    const provider = {
      t: (key: string) => (key === 'loading' ? 'Procesando' : undefined),
    };
    const [button] = buttonsIn(stage);
    setProps(button, { i18nProvider: provider, onActivate: pending(800) });
    button?.addEventListener('click', () => {
      setTimeout(() => {
        log(
          `Announced: ${stage.ownerDocument.querySelector('[data-war-button-live=polite]')?.textContent ?? ''}`,
        );
      }, 50);
    });
  },
});
