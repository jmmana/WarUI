import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F18',
  'RTL-Aware Tokens',
  'Start and end paddings flip with the writing direction.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const tokens: Record<string, string> = {
        '--war-textbox-padding-inline-start': '2rem',
        '--war-textbox-border-start-width': '6px',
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
      demo.button('Toggle RTL', () => {
        demo.field.dir = demo.field.dir === 'rtl' ? 'ltr' : 'rtl';
        return demo.field.dir;
      });
    },
  },
);
