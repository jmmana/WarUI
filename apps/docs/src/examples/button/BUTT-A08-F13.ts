import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F13',
  title: 'Roving tabindex in groups',
  description: 'A group is a single tab stop with arrow, Home and End keys.',
  expectedBehavior: 'Arrows move between the buttons.',
  markup: `<war-button-group label="Align" mode="single"><war-button>Start</war-button><war-button>Center</war-button><war-button>End</war-button></war-button-group>`,
});
