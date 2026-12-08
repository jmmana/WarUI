import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A02-F09',
  'Auto-advance between segments',
  'Filling a segment moves to the next field; Backspace in an empty field goes back.',
  {
    fields: [
      [
        ['label', 'Day'],
        ['mask', '99'],
        ['auto-advance', true],
      ],
      [
        ['label', 'Month'],
        ['mask', '99'],
        ['auto-advance', true],
      ],
      [
        ['label', 'Year'],
        ['mask', '9999'],
        ['auto-advance', true],
      ],
    ],
    readout: (f) =>
      `focused=${f.find((x) => x.matches(':focus-within'))?.label ?? 'none'}`,
    check: {
      run: async ([a], lib) => {
        a!.focus();
        lib.warMaskedInputTestUtils.type(a!, '12');
        await new Promise((r) => setTimeout(r, 0));
        return `focused=${(document.activeElement as HTMLElement & { label: string }).label}`;
      },
      expect: 'focused=Month',
    },
  },
);
