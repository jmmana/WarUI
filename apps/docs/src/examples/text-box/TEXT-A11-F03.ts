import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F03',
  'Border Radius Tokens',
  'Changes the corner radius.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const tokens: Record<string, string> = {
        '--war-textbox-radius': '1.5rem',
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
