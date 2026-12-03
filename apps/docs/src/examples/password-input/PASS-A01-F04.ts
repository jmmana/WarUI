import { choice } from '../../lib/element-example.js';
import { passwordExample } from '../../lib/password-example.js';

export default passwordExample(
  'PASS-A01-F04',
  'Auto-hide after a delay',
  'Reveal the sample and wait for the selected delay, or leave the input to mask immediately.',
  [choice('delay', 'Delay in milliseconds', '2000', ['1000', '2000', '5000'])],
  [
    ['revealable', true],
    ['auto-hide', '2000'],
  ],
  (values) => [
    ['revealable', true],
    ['auto-hide', String(values.delay)],
  ],
);
