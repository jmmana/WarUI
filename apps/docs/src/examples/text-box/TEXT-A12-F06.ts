import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F06',
  'flush() and cancel()',
  'Type, then flush or cancel the pending emission.',
  {
    attributes: [['debounce-ms', 4000]],
    setup: (element) => {
      const demo = demoTools(element);
      demo.on('war-debounced-value-change');
      demo.button('Flush', () => demo.field.flushPending());
      demo.button('Cancel', () => {
        demo.field.cancelPending();
        return 'cancelled';
      });
      demo.button('Pending?', () => ({ hasPending: demo.field.hasPending }));
    },
  },
);
