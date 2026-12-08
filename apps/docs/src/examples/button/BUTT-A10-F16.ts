import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F16',
  title: 'Unstyled / headless mode',
  description:
    'unstyled drops the library styles while behaviour, ARIA and data attributes remain.',
  expectedBehavior:
    'The unstyled button looks like a browser default yet still toggles loading.',
  markup: `<war-button>Styled</war-button><war-button unstyled keep-focus-ring>Unstyled</war-button>`,
  setup(stage, log) {
    const [, headless] = buttonsIn(stage);
    headless?.addEventListener('click', () => {
      log(
        `state=${headless.shadowRoot?.querySelector('[part=base]')?.getAttribute('data-state') ?? ''}`,
      );
    });
  },
});
