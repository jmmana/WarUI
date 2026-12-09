import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F20',
  'Opt-In Performance Marks',
  'Marks are recorded only while perf-marks is on.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Toggle marks', () => {
        demo.field.perfMarks = !demo.field.perfMarks;
        return 'perfMarks=' + demo.field.perfMarks;
      });
      demo.button('Count marks', () => ({
        marks: performance.getEntriesByName('war-text-box:input').length,
      }));
    },
  },
);
