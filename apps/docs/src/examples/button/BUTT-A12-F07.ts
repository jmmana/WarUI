import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A12-F07',
  title: '<war-button> Web Component with attribute and property reflection',
  description:
    'Attributes and properties stay in sync on the real custom element.',
  expectedBehavior: 'Setting the property updates the attribute.',
  markup: `<war-button variant="tonal">Reflect</war-button><war-button>Set size = lg</war-button>`,
  setup(stage, log) {
    const [target, toggle] = buttonsIn(stage);
    toggle?.addEventListener('click', () => {
      setProps(target, { size: 'lg' });
      setTimeout(
        () => log(`size attribute = ${target?.getAttribute('size') ?? ''}`),
        50,
      );
    });
  },
});
