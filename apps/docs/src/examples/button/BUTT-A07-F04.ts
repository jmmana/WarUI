import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F04',
  title: 'Inherited size, variant and disabled',
  description: 'Group props apply to every child without its own value.',
  expectedBehavior:
    'Children are large and outlined; group disabled disables all.',
  markup: `<war-button-group label="View" size="lg" variant="outlined" disabled><war-button>Day</war-button><war-button>Week</war-button><war-button>Month</war-button></war-button-group>`,
});
