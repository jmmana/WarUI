import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F03',
  title: 'Spacing and sizing tokens',
  description: 'Height, padding and gap are custom properties.',
  expectedBehavior: 'The button resizes.',
  markup: `<war-button start-icon="plus" style="--war-button-height:3.5rem;--war-button-padding-inline:2rem;--war-button-gap:1rem">Tall</war-button>`,
});
