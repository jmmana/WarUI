import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F07',
  title: 'Intent and variant mapping',
  description: 'Any intent combines with any variant through semantic tokens.',
  expectedBehavior: 'Rows stay consistent.',
  markup: `<war-button intent="success">Solid</war-button> <war-button intent="success" variant="tonal">Tonal</war-button> <war-button intent="success" variant="outlined">Outlined</war-button>`,
});
