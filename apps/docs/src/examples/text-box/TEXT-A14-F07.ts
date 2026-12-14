import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A14-F07',
  'Locator helper: fill, clear, read error and counter',
  'findWarTextBox gives Playwright-style helpers built on the rendered parts.',
  {
    attributes: [
      ['label', 'Email'],
      ['counter', 'used'],
      ['maxlength', 30],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      const run = async (action: 'fill' | 'clear') => {
        const { findWarTextBox } = await import('@warlockcode/warui');
        const box = findWarTextBox(demo.doc, { name: 'Email' });
        if (!box) return demo.show('no field named Email');
        if (action === 'fill') await box.fill('a@b.co');
        else await box.clear();
        demo.show({
          value: box.value,
          counter: box.counter(),
          error: box.error(),
          invalid: box.isInvalid(),
        });
      };
      demo.button("fill('a@b.co')", () => run('fill'));
      demo.button('clear()', () => run('clear'));
    },
  },
);
