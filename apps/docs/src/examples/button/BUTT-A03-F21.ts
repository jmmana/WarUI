import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F21',
  title: 'Forced colors adornments',
  description: 'Badges, dots and keys keep outlines in forced colors.',
  expectedBehavior:
    'Under a high contrast theme every adornment stays visible.',
  attributes: [
    ['theme', 'high-contrast'],
    ['badge', '4'],
    ['dot', 'danger'],
    ['dot-label', 'Error'],
    ['shortcut', 'Alt+N'],
  ],
});
