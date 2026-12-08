import { buttonMarkup } from '../../lib/button-markup-example.js';
import { watchDevWarnings } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A14-F08',
  title: 'Dev warning: icon-only button without an accessible name',
  description:
    'An icon-only button with no label produces a development warning.',
  expectedBehavior: 'The unnamed icon button warns; the named one does not.',
  markup: `<war-button icon-only>x</war-button><war-button icon-only aria-label="Close">x</war-button>`,
  setup(stage, log) {
    watchDevWarnings(stage, log);
  },
});
