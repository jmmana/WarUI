import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F02',
  'Auto-grow from minRows',
  'Type new lines and the field grows from two rows.',
  {
    attributes: [
      ['multiline', true],
      ['auto-grow', true],
      ['min-rows', 2],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.on('war-height-change');
      demo.button('Insert 9 lines', () => {
        demo.field.setValue(
          Array.from({ length: 9 }, (_, i) => 'line ' + (i + 1)).join('\n'),
        );
      });
    },
  },
);
