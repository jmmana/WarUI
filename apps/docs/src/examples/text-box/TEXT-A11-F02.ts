import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F02',
  'Colour Token Overrides',
  'Overrides background, text and border from library tokens.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const tokens: Record<string, string> = {
        '--war-textbox-bg': 'Field',
        '--war-textbox-fg': 'FieldText',
        '--war-textbox-border-color': 'LinkText',
      };
      demo.button('Apply tokens', () => {
        for (const [k, v] of Object.entries(tokens))
          demo.field.style.setProperty(k, v);
        return tokens;
      });
      demo.button('Reset', () => {
        demo.field.removeAttribute('style');
        return 'defaults';
      });
    },
  },
);
