import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F01',
  'Programmatic label association',
  'The label for attribute follows a generated or custom input id.',
  { attributes: [['input-id', 'profile-name']] },
);
