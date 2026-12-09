import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F15',
  title: 'Bidi-safe label isolation',
  description: 'Label and badge are separate bidi runs.',
  expectedBehavior: 'Punctuation stays with its own run in both directions.',
  markup: `<war-button badge="3">مرحبا (beta)!</war-button>`,
});
