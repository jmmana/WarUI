import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F11',
  title: 'Status dot',
  description: 'dot shows a status colour described by dot-label.',
  expectedBehavior: 'A success dot is visible and announced as Online.',
  label: 'Chat',
  attributes: [
    ['dot', 'success'],
    ['dot-label', 'Online'],
  ],
});
