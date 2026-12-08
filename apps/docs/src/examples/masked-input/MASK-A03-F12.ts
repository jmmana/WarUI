import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A03-F12',
  'Custom presets registry',
  'A team preset is registered once and used by name, with its own check and sample.',
  {
    fields: [[['preset', 'ticket']]],
    props: (_, __, lib) => {
      lib.registerMaskPreset('ticket', {
        mask: '\\T\\K-9999',
        validate: (_v, raw) =>
          raw === '0000' ? 'Ticket 0000 is reserved' : '',
        sample: 'TK-0042',
      });
      return { preset: 'ticket' };
    },
    buttons: [['Fill sample', ([f]) => f!.setValue(f!.exampleValue())]],
    readout: ([f]) => `value=${f!.value} ${f!.errors.join()}`,
    check: { type: '0000', expect: 'value=TK-0000 Ticket 0000 is reserved' },
  },
);
