import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F09',
  'Thrash-Free Auto-Resize',
  'A burst of edits is measured once per frame.',
  {
    attributes: [
      ['multiline', true],
      ['auto-grow', true],
      ['max-rows', 8],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      let n = 0;
      demo.field.addEventListener('war-height-change', () => n++);
      demo.button('30 edits in one frame', () => {
        for (let i = 0; i < 30; i++) demo.field.setRangeText('a\n', 0, 0);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => demo.show('height changes: ' + n)),
        );
      });
    },
  },
);
