import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F17',
  title: 'Read only',
  description: 'readonly blocks changes while keeping the current state.',
  expectedBehavior: 'The toggle stays on when activated.',
  label: 'Locked',
  attributes: [
    ['toggleable', true],
    ['selected', true],
    ['readonly', true],
  ],
});
