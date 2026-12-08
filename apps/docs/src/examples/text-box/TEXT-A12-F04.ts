import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F04',
  'Throttled Change Emission',
  'At most one event per second, plus the trailing value.',
  {
    attributes: [['throttle-ms', 1000]],
    setup: (element) => {
      const demo = demoTools(element);
      let count = 0;
      demo.on('war-throttled-value-change', (detail) => ({
        emission: ++count,
        detail,
      }));
    },
  },
);
