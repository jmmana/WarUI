import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F07',
  title: 'Disabled reason',
  description:
    'disabled-reason explains why a soft disabled button is blocked.',
  expectedBehavior: 'Focus or hover shows the reason and Escape dismisses it.',
  attributes: [
    ['soft-disabled', true],
    ['disabled-reason', 'Fill the required fields first'],
  ],
});
