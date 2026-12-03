import { choice } from '../../lib/element-example.js';
import { passwordExample } from '../../lib/password-example.js';

export default passwordExample(
  'PASS-A01-F07',
  'Visibility toggle icons and labels',
  'The custom symbol is decorative. The accessible name describes the next action and changes after activation.',
  [
    choice('label', 'Show action label', 'Reveal sample', [
      'Reveal sample',
      'Unmask sample',
    ]),
  ],
  [
    ['revealable', true],
    ['show-label', 'Reveal sample'],
    ['hide-label', 'Mask sample'],
  ],
  (values) => [
    ['revealable', true],
    ['show-label', String(values.label)],
    ['hide-label', 'Mask sample'],
  ],
  '◉',
);
