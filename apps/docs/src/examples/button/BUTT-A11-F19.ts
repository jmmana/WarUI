import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A11-F19',
  title: 'SSR and Hydration Cost Minimisation',
  description:
    'A link button renders as a plain anchor with the same markup on server and client.',
  expectedBehavior: 'The rendered base part is an anchor element.',
  markup: `<war-button href="#docs">Static link</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    setTimeout(() => {
      log(
        `base element: ${button?.shadowRoot?.querySelector('[part=base]')?.tagName.toLowerCase() ?? ''}`,
      );
    }, 50);
  },
});
