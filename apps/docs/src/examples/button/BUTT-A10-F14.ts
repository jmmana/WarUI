import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F14',
  title: 'Density tokens',
  description: 'density changes height and padding.',
  expectedBehavior: 'Three densities side by side.',
  markup: `<war-button density="compact">Compact</war-button> <war-button>Comfortable</war-button> <war-button density="spacious">Spacious</war-button>`,
});
