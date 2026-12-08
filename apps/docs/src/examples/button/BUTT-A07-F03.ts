import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F03',
  title: 'Vertical orientation',
  description: 'The group lays its buttons on the block axis.',
  expectedBehavior: 'Buttons stack and share the group width.',
  markup: `<war-button-group label="View" orientation="vertical" block><war-button>Day</war-button><war-button>Week</war-button><war-button>Month</war-button></war-button-group>`,
});
