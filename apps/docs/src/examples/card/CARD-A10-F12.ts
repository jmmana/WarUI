import { cardExample } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A10-F12',
  title: 'One entry point per framework',
  expectedBehavior:
    'Each wrapper package imports only the card element and its own framework; unused framework code is absent from a bundle.',
  controls: [],
  attributes: { heading: 'Tree-shakeable', variant: 'outlined' },
  markup:
    '<p slot="body">@warlockcode/warui-react, -angular and -vue are separate side-effect-free packages that share @warlockcode/warui.</p>',
});
