import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F15',
  'Floating Label Transition Tokens',
  'Slows down the floating transition and changes its scale.',
  {
    attributes: [['label-placement', 'floating']],
    setup: (element) => {
      const demo = demoTools(element);
      const tokens: Record<string, string> = {
        '--war-motion-label-duration': '900ms',
        '--war-textbox-label-float-scale': '0.65',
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
      demo.button('Toggle value', () =>
        demo.field.setValue(demo.field.value ? '' : 'Ada'),
      );
    },
  },
);
