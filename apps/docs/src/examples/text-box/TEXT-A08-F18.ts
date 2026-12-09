import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F18',
  'Cancelable Key Interception',
  'Arrow keys and Enter are consumed by your hook.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      demo.field.beforeKey = (event) => {
        if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key))
          return false;
        demo.show('consumed ' + event.key);
        return true;
      };
    },
  },
);
