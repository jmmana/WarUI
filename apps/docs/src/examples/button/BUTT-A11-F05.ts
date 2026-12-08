import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A11-F05',
  title: 'Zero Runtime CSS-in-JS by Default',
  description:
    'Styles are adopted constructable sheets; no style element is injected at runtime.',
  expectedBehavior: 'The log reports adopted sheets and no style tags.',
  markup: `<war-button>Static CSS</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    setTimeout(() => {
      const root = button?.shadowRoot;
      log(
        `adopted sheets: ${root?.adoptedStyleSheets.length ?? 0}, style tags: ${root?.querySelectorAll('style').length ?? 0}`,
      );
    }, 50);
  },
});
