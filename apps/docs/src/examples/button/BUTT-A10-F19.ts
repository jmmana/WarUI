import { warVar } from '@warlockcode/warui';
import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F19',
  title: 'Token helpers for CSS-in-JS',
  description: 'warVar and warTokens give typed var() references.',
  expectedBehavior: 'The log shows the var() string.',
  markup: `<war-button>Styled</war-button>`,
  setup: (_stage, log) => log(warVar('button.fill')),
});
