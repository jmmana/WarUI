import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F08',
  title: 'Brand palette for custom intents',
  description: 'custom-color derives the palette of a custom intent.',
  expectedBehavior: 'Solid and outlined derive from one colour.',
  markup: `<war-button intent="custom" custom-color="rebeccapurple">Brand</war-button> <war-button intent="custom" custom-color="rebeccapurple" variant="outlined">Brand outlined</war-button>`,
});
