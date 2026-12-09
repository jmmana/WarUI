import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F03',
  title: 'Directional icon flipping',
  description: 'mirror-icons-in-rtl flips arrows and chevrons only.',
  expectedBehavior: 'The arrow mirrors; the check does not.',
  markup: `<war-button start-icon="arrow-right" mirror-icons-in-rtl>Continue</war-button> <war-button start-icon="check" mirror-icons-in-rtl>Done</war-button>`,
});
