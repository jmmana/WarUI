import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F09',
  'Density Tokens',
  'Scales the height with one token.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const tokens: Record<string, string> = { '--war-density-scale': '1.5' };
      demo.button('Scale 1.5', () => {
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
