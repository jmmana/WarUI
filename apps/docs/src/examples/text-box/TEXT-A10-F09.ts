import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F09',
  'Mask waits for composition',
  'Composed text is masked once it is committed.',
  { attributes: [['mask', 'aaa-999']] },
);
