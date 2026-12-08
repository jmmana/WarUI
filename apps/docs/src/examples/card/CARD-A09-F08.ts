import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A09-F08',
  title: 'Language attribute propagation',
  expectedBehavior:
    'The card exposes its language to assistive technology; a lang on inner content overrides it for that fragment.',
  controls: [choice('lang', 'Language', 'ja', ['en', 'ja', 'fr'])],
  attributes: { heading: 'こんにちは' },
  markup: '<p slot="body">Hello <span lang="fr">Bonjour</span></p>',
});
