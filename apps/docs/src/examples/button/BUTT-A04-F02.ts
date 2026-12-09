import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F02',
  title: 'Focus visible ring',
  description: 'The ring shows for keyboard focus only.',
  expectedBehavior: 'Tab shows the ring, a mouse click does not.',
  attributes: [],
});
