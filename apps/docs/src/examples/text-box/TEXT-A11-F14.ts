import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F14',
  'Focus Ring Tokens',
  'Width, style, offset and duration of the focus ring.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const tokens: Record<string, string> = {
        '--war-textbox-focus-ring-width': '4px',
        '--war-textbox-focus-ring-style': 'dashed',
        '--war-textbox-focus-ring-offset': '4px',
        '--war-motion-focus-duration': '600ms',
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
      demo.button('Focus', () => demo.field.focus());
    },
  },
);
