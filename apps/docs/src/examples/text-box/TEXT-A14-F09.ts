import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A14-F09',
  'Deterministic Test Mode',
  'No debounce, async delay or motion.',
  {
    attributes: [
      ['test-mode', true],
      ['debounce-ms', 5000],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.on('war-debounced-value-change');
    },
  },
);
