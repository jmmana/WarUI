import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F06',
  title: 'Focus-visible ring',
  description: 'A themeable ring appears for keyboard focus only.',
  expectedBehavior: 'Tabbing shows a 3px ring.',
  markup: `<war-button style="--war-button-focus-ring-width:3px">Tab to me</war-button>`,
});
