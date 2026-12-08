import { registerTextBoxTheme } from '@warlockcode/warui';
import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F20',
  'Runtime Theme Registration',
  'Registers a named theme and applies it with theme="brand".',
  {
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Register and apply', () => {
        registerTextBoxTheme('brand', {
          '--war-textbox-radius': '1rem',
          '--war-textbox-border-color': 'LinkText',
        });
        demo.field.theme = 'brand';
        return 'theme=brand';
      });
      demo.button('Back to auto', () => {
        demo.field.theme = 'auto';
        return 'theme=auto';
      });
    },
  },
);
