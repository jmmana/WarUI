import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F17',
  title: 'Reduced motion',
  description: 'motion="reduce" or the system setting stops animation.',
  expectedBehavior: 'The loading indicator does not spin.',
  markup: `<war-button motion="reduce" loading>Saving</war-button>`,
});
