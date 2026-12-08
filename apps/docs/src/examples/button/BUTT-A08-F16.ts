import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F16',
  title: 'Forced colours',
  description:
    'Variants map to system colours under forced-colors; the attribute emulates it.',
  expectedBehavior: 'Boundaries stay visible.',
  markup: `<war-button forced-colors>Solid</war-button> <war-button forced-colors variant="ghost">Ghost</war-button> <war-button forced-colors pressed="true">Pressed</war-button>`,
});
