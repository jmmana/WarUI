import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, onEvent, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F19',
  title: 'Runtime locale and direction switching',
  description:
    'Changing locale or dir updates formats in place; the node, focus and state stay.',
  expectedBehavior: 'The badge reformats while focus stays on the same button.',
  markup: `<war-button badge="12345" locale="en" toggle>Inbox</war-button><war-button>Switch locale</war-button>`,
  setup(stage, log) {
    const [target, toggle] = buttonsIn(stage);
    onEvent(
      target,
      'war-locale-change',
      log,
      (detail) => `locale-change ${JSON.stringify(detail)}`,
    );
    const locales = ['ar', 'de', 'en'];
    let index = 0;
    toggle?.addEventListener('click', () => {
      setProps(target, { locale: locales[index++ % locales.length] });
      target?.focus();
    });
  },
});
