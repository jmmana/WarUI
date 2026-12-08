import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F16',
  'Reduced Motion and Motion Scale',
  'A motion scale of 0 removes transitions; reduced motion does too.',
  {
    attributes: [['label-placement', 'floating']],
    setup: (element) => {
      const demo = demoTools(element);
      const tokens: Record<string, string> = { '--war-motion-scale': '0' };
      demo.button('Motion off', () => {
        for (const [k, v] of Object.entries(tokens))
          demo.field.style.setProperty(k, v);
        return tokens;
      });
      demo.button('Reset', () => {
        demo.field.removeAttribute('style');
        return 'defaults';
      });
      demo.button(
        'Read duration',
        () =>
          getComputedStyle(demo.field.shadowRoot!.querySelector('.label-row')!)
            .transitionDuration,
      );
    },
  },
);
