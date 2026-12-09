import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F04',
  title: 'Pressed styling hook',
  description: 'data-pressed and pressed-class exist only during a press.',
  expectedBehavior: 'The button gets the class while held down.',
  attributes: [['pressed-class', 'is-down']],
});
