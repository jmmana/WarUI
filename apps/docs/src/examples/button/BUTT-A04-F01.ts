import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F01',
  title: 'Hover state',
  description:
    'Hover styling applies to hover capable pointers and to data-hovered.',
  expectedBehavior:
    'Hovering darkens the button; touch devices keep no sticky hover.',
  attributes: [],
});
