import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F16',
  'Thrash-free measurement',
  'Many edits in one frame cause a single measurement.',
  {
    attributes: [
      ['multiline', true],
      ['auto-grow', true],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      let measured = 0;
      demo.field.addEventListener('war-height-change', () => measured++);
      demo.button('Type 50 characters at once', () => {
        for (let i = 0; i < 50; i++) demo.field.setRangeText('x\n', 0, 0);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => demo.show('height changes: ' + measured)),
        );
      });
    },
  },
);
