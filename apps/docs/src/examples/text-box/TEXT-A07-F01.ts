import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F01',
  'Fixed rows',
  'A textarea with four visible rows; the button counts its lines.',
  {
    attributes: [
      ['multiline', true],
      ['rows', 4],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Count lines', () => ({
        rows: 4,
        lines: demo.field.getLineCount(),
      }));
    },
  },
);
