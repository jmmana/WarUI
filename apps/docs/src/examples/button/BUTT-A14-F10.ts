import { buttonMarkup } from '../../lib/button-markup-example.js';
import { watchDevWarnings } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A14-F10',
  title: 'Dev warnings for conflicting or invalid prop combinations',
  description:
    'Conflicting props such as dashed with the solid variant are reported with a suggestion.',
  expectedBehavior: 'Each conflicting button logs a warning.',
  markup: `<war-button dashed variant="solid">Dashed solid</war-button><war-button circle full-width>Circle full width</war-button>`,
  setup(stage, log) {
    watchDevWarnings(stage, log);
  },
});
