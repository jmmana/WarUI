import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F01',
  title: 'Attached horizontal button group',
  description: 'war-button-group joins its war-button children.',
  expectedBehavior:
    'Buttons share borders and only the outer corners stay rounded.',
  markup: `<war-button-group label="View" ><war-button>Day</war-button><war-button>Week</war-button><war-button>Month</war-button></war-button-group>`,
});
