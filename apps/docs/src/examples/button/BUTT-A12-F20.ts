import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A12-F20',
  title: 'Strict CSP, Trusted Types and Shadow DOM style delivery',
  description:
    'Styles are adopted constructable sheets; no style element or inline script is injected.',
  expectedBehavior: 'The log reports sheets and zero style elements.',
  markup: `<war-button>CSP safe</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    setTimeout(() => {
      const root = button?.shadowRoot;
      log(
        `adopted sheets: ${root?.adoptedStyleSheets.length ?? 0}, style elements: ${root?.querySelectorAll('style').length ?? 0}`,
      );
    }, 50);
  },
});
