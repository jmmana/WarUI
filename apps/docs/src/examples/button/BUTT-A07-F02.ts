import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F02',
  title: 'Spaced group with configurable gap',
  description:
    'attached="false" separates the buttons by a token gap; responsive="wrap" wraps them.',
  expectedBehavior: 'Buttons are spaced and wrap in narrow containers.',
  markup: `<war-button-group label="View" attached="false" gap="md" responsive="wrap"><war-button>Day</war-button><war-button>Week</war-button><war-button>Month</war-button></war-button-group>`,
});
