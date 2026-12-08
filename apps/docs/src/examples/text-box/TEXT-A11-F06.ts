import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F06',
  'Interaction State Tokens',
  'Hover and focus borders have their own tokens.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const tokens: Record<string, string> = {
        '--war-textbox-hover-border-color': 'LinkText',
        '--war-textbox-focus-border-color': 'Highlight',
        '--war-textbox-readonly-bg': 'ButtonFace',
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
