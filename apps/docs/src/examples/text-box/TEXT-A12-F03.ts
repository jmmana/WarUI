import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F03',
  'Debounced Change Emission',
  'The debounced event fires once, 500ms after you stop typing.',
  {
    attributes: [['debounce-ms', 500]],
    setup: (element) => {
      const demo = demoTools(element);
      demo.on('war-debounced-value-change');
    },
  },
);
