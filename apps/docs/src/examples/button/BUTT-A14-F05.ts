import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A14-F05',
  title: "Polymorphic 'as' prop",
  description:
    'The as attribute forces the rendered element: a native button or an anchor.',
  expectedBehavior:
    'The log lists the native tag each button renders inside its base part.',
  markup: `<war-button as="button">As button</war-button><war-button as="a" href="#docs">As link</war-button>`,
  setup(stage, log) {
    setTimeout(() => {
      const tags = buttonsIn(stage).map(
        (b) =>
          b.shadowRoot?.querySelector('[part=base]')?.tagName.toLowerCase() ??
          'pending',
      );
      log(`rendered: ${tags.join(', ')}`);
    }, 50);
  },
});
