import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F09',
  title: 'Keyboard shortcut hint',
  description: 'shortcut renders kbd keys per platform.',
  expectedBehavior:
    'Command or Ctrl plus S is shown and exposed with aria-keyshortcuts.',
  attributes: [['shortcut', 'Mod+S']],
});
