import { choice } from '../../lib/element-example.js';
import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A09-F09',
  'Resize and container responsiveness',
  'Buttons wrap and stretch in narrow containers.',
  {
    controls: [
      choice('width', 'Container width', '12em', ['12em', '18em', '30em']),
    ],
    attributes: [
      ['revealable', true],
      ['clearable', true],
      ['generator', 'password'],
    ],
    sample: 'demo-only-value',
    setup: ({ field, values }) => {
      field.style.setProperty('--war-password-width', String(values.width));
    },
  },
);
