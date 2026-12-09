import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F15',
  'Line count and row metrics',
  'Reads logical lines, visual rows and the caret line.',
  {
    attributes: [
      ['multiline', true],
      ['auto-grow', true],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      const report = () =>
        demo.show({
          lines: demo.field.getLineCount(),
          rows: demo.field.getVisualRowCount(),
          caret: demo.field.getCaretLine(),
        });
      demo.field.addEventListener('war-input', () =>
        requestAnimationFrame(report),
      );
      demo.button('Measure', report);
    },
  },
);
