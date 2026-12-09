import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F01',
  title: 'Logical CSS properties',
  description: 'Padding and gap follow the writing direction.',
  expectedBehavior: 'Right to left swaps the start and end sides.',
  markup: `<war-button style="--war-button-padding-inline:2rem" start-icon="plus">Add item</war-button>`,
});
