import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, pending, setProps } from '../../lib/button-demo-helpers.js';
import { setPseudoLocale } from '@warlockcode/warui';

export default buttonMarkup({
  featureId: 'BUTT-A09-F21',
  title: 'Pseudo-localisation and RTL test mode',
  description:
    'A development pseudo-locale accents, expands and brackets catalogue strings.',
  expectedBehavior:
    'Catalogue strings are bracketed and longer; the consumer label is untouched.',
  markup: `<war-button>Save</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    setPseudoLocale({ expansion: 40, markers: true });
    setProps(button, { onActivate: pending(800) });
    button?.addEventListener('click', () => {
      setTimeout(() => {
        log(
          `Announced: ${stage.ownerDocument.querySelector('[data-war-button-live=polite]')?.textContent ?? ''}`,
        );
        setPseudoLocale(undefined);
      }, 50);
    });
  },
});
