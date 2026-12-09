import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F03',
  'maxRows cap with scroll',
  'Growth stops at four rows and the content scrolls.',
  {
    attributes: [
      ['multiline', true],
      ['auto-grow', true],
      ['max-rows', 4],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.on('war-overflow-change');
      demo.button('Insert 9 lines', () => {
        demo.field.setValue(
          Array.from({ length: 9 }, (_, i) => 'line ' + (i + 1)).join('\n'),
        );
      });
    },
  },
);
