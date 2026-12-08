import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A03-F09',
  'Percent, unit and measure inputs',
  'Pick a unit; the value stays in range and converts when the unit changes.',
  {
    fields: [
      [
        ['preset', 'unit'],
        ['unit', 'kg'],
        ['min', '0'],
        ['max', '500'],
      ],
    ],
    buttons: [
      [
        'Show in lb',
        ([f], lib) => {
          const next = lib.convertUnit(Number(f!.typedValue), f!.unit, 'lb');
          f!.unit = 'lb';
          f!.max = 1100;
          f!.setValue(next.toFixed(2));
        },
      ],
    ],
    readout: ([f]) => `value=${f!.value} ${f!.unit}`,
    check: {
      type: '100',
      run: ([f], lib) => {
        f!.setValue(lib.convertUnit(100, 'kg', 'lb').toFixed(2));
        return `value=${f!.value}`;
      },
      expect: 'value=220.46',
    },
  },
);
