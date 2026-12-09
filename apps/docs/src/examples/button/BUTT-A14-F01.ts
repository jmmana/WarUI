import { buttonMarkup } from '../../lib/button-markup-example.js';
import { watchDevWarnings } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A14-F01',
  title: 'Fully typed props with literal unions and IntelliSense preview',
  description:
    'Properties use literal unions; invalid values are reported instead of being silently accepted.',
  expectedBehavior: 'The invalid variant triggers a warning.',
  markup: `<war-button variant="solid" size="md" intent="primary">Typed</war-button><war-button variant="nope">Invalid</war-button>`,
  setup(stage, log) {
    watchDevWarnings(stage, log);
  },
});
