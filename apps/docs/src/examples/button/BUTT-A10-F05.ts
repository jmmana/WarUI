import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F05',
  title: 'Elevation tokens for raised and pressed depth',
  description:
    'The elevated variant takes its shadow from the elevation scale, 0 to 3.',
  expectedBehavior: 'Shadows deepen from flat to level 3.',
  markup: `<war-button variant="elevated" elevation="0">0</war-button><war-button variant="elevated" elevation="1">1</war-button><war-button variant="elevated" elevation="3">3</war-button>`,
});
