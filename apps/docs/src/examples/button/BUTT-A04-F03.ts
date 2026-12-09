import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F03',
  title: 'Pressed state',
  description: 'Enter activates once on keydown and Space on keyup.',
  expectedBehavior:
    'Holding Space shows the pressed state and Escape cancels it.',
  attributes: [],
  setup(element, log) {
    let count = 0;
    element.addEventListener('war-click', () => log(`clicks: ${++count}`));
  },
});
