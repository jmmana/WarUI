import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F17',
  'Caret-following scroll',
  'Past the cap the view follows the caret to the new line.',
  {
    attributes: [
      ['multiline', true],
      ['auto-grow', true],
      ['max-rows', 3],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Append a line', () => {
        const end = demo.field.value.length;
        demo.field.focus();
        demo.field.setRangeText('\nnew line', end, end, 'end');
        const area = demo.field.inputElement!;
        requestAnimationFrame(() => {
          area.scrollTop = area.scrollHeight;
          demo.show({ scrollTop: area.scrollTop });
        });
      });
    },
  },
);
