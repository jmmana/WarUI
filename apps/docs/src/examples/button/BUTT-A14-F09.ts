import { buttonMarkup } from '../../lib/button-markup-example.js';
import { watchDevWarnings } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A14-F09',
  title: 'Dev warning: nested interactive content',
  description:
    'Focusable content inside a button slot produces a development warning.',
  expectedBehavior: 'The nested link triggers a warning.',
  markup: `<war-button>Open<span slot="end"><a href="#x">more</a></span></war-button>`,
  setup(stage, log) {
    watchDevWarnings(stage, log);
  },
});
