import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F09',
  title: 'Roving focus toolbar',
  description: 'The group is one tab stop with arrow, Home and End navigation.',
  expectedBehavior: 'Arrow keys move focus; Tab leaves the group.',
  markup: `<war-button-group label="View" mode="single" default-value="Week"><war-button>Day</war-button><war-button>Week</war-button><war-button>Month</war-button></war-button-group>`,
});
