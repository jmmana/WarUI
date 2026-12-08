import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A12-F09',
  title: 'Polymorphic rendering and router link integration',
  description:
    'href renders an anchor while keeping the button styling and API.',
  expectedBehavior: 'The link button renders an anchor element.',
  markup: `<war-button href="#docs">Docs</war-button><war-button>Button</war-button>`,
  setup(stage, log) {
    setTimeout(() => {
      log(
        buttonsIn(stage)
          .map(
            (b) =>
              b.shadowRoot
                ?.querySelector('[part=base]')
                ?.tagName.toLowerCase() ?? '',
          )
          .join(' / '),
      );
    }, 50);
  },
});
