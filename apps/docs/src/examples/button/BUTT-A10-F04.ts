import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F04',
  title: 'Typography tokens',
  description: 'Font family, size and weight are custom properties.',
  expectedBehavior: 'The label takes the new typography.',
  markup: `<war-button style="--war-button-font-family:serif;--war-button-font-size:1.25rem;--war-button-font-weight:700">Serif label</war-button>`,
});
