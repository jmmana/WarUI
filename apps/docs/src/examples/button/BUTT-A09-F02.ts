import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F02',
  title: 'Icon position mirroring',
  description:
    'Start and end content follow direction while DOM order stays logical.',
  expectedBehavior: 'In RTL the start icon is on the right.',
  markup: `<war-button start-icon="plus">Add<span slot="end">★</span></war-button>`,
});
