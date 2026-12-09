import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F18',
  'Dynamic masks',
  'The layout switches from a 9 digit to a 14 digit identifier as you type.',
  { properties: () => ({ masks: ['999.999-999', '99.999.999/9999-99'] }) },
);
