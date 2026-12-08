import { check } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F09',
  'Loading spinner adornment',
  'The spinner is shown while loading is on and exposes a status role.',
  {
    controls: [check('loading', 'Loading', true)],
    properties: (values) => ({ loading: values.loading }),
  },
);
