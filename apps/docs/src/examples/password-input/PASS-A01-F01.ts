import { choice } from '../../lib/element-example.js';
import { passwordExample } from '../../lib/password-example.js';

export default passwordExample(
  'PASS-A01-F01',
  'Masked input',
  'Type or paste a sample password. The native field masks it and advertises the selected autofill purpose.',
  [
    choice('purpose', 'Autofill purpose', 'current-password', [
      'current-password',
      'new-password',
    ]),
  ],
  [['autocomplete', 'current-password']],
  (values) => [['autocomplete', String(values.purpose)]],
);
