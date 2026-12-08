import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F13',
  'Slot Content Styling',
  'Slotted adornments follow the adornment tokens.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const icon = demo.doc.createElement('span');
      icon.slot = 'prefix';
      icon.textContent = '@';
      demo.field.append(icon);
      const tokens: Record<string, string> = {
        '--war-textbox-adornment-color': 'LinkText',
        '--war-textbox-adornment-size': '1.5rem',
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
