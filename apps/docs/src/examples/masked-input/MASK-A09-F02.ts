import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A09-F02',
  'Translatable strings',
  'Built-in texts follow the field language (English and Spanish are included).',
  {
    fields: [
      [
        ['label', 'Código'],
        ['lang', 'es'],
        ['mask', '99'],
        ['required', true],
      ],
    ],
    readout: ([f]) => `${part(f!, 'mask-announcer')} ${f!.validationMessage}`,
    check: { type: '12', expect: 'Completo' },
  },
);
