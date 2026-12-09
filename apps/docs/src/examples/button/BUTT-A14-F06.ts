import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, watchDevWarnings } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A14-F06',
  title: 'asChild slot composition',
  description:
    'as-child merges button behaviour onto a single slotted element.',
  expectedBehavior:
    'The slotted anchor keeps its element and gains the button behaviour.',
  markup: `<war-button as-child><a href="#docs">Docs link</a></war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    button?.addEventListener('war-activate', () =>
      log('activated through the slotted anchor'),
    );
    watchDevWarnings(stage, log);
  },
});
