import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F19',
  'Programmatic sizing and persistence',
  'The size you set with the handle is stored and restored.',
  {
    attributes: [
      ['multiline', true],
      ['resize', 'vertical'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      const key = 'war-text-box-demo-size';
      demo.field.addEventListener('war-size-change', () =>
        localStorage.setItem(key, String(demo.field.getSize().height)),
      );
      demo.button('Set 120px and store', () => {
        demo.field.setSize({ height: 120 });
        localStorage.setItem(key, '120');
        return demo.field.getSize();
      });
      demo.button('Reset', () => demo.field.resetSize());
      demo.button('Restore', () => {
        demo.field.setSize({
          height: Number(localStorage.getItem(key) ?? 120),
        });
        return demo.field.getSize();
      });
    },
  },
);
