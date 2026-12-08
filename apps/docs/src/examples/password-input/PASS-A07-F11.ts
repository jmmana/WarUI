import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A07-F11',
  'Pseudo-locale and layout testing',
  'Long accented strings expose clipping.',
  {
    attributes: [
      ['strength-meter', true],
      ['revealable', true],
      ['generator', 'password'],
    ],
    properties: {
      messages: {
        passwordField: '[Þåšsŵöŕð ļöñĝĝĝ]',
        passwordShow: '[Šĥöŵ þåšsŵöŕð ñöŵ]',
        passwordGenerate: '[Ĝéñéŕåţé å þåšsŵöŕð]',
        passwordStrength: '[Šţŕéñĝţĥ {level}]',
      },
    },
    sample: 'sunshine7',
  },
);
