import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F07',
  'Minimal Re-render',
  'Setting a prop to the same value mutates nothing.',
  {
    attributes: [['helper-text', 'Same text']],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Set same helper 100 times', () => {
        let n = 0;
        const observer = new MutationObserver((r) => (n += r.length));
        observer.observe(demo.field.shadowRoot!, {
          subtree: true,
          childList: true,
          characterData: true,
        });
        for (let i = 0; i < 100; i++) demo.field.helperText = 'Same text';
        requestAnimationFrame(() => {
          demo.show('DOM mutations: ' + n);
          observer.disconnect();
        });
      });
    },
  },
);
