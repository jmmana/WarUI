import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F06',
  title: 'Light, dark and system themes',
  description: 'theme and color-scheme re-skin without remounting.',
  expectedBehavior: 'Each button follows its theme.',
  markup: `<war-button theme="light">Light</war-button> <war-button theme="dark">Dark</war-button> <war-button color-scheme="system">System</war-button>`,
});
