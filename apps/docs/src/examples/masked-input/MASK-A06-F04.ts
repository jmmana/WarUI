import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A06-F04',
  'Controlled and uncontrolled modes',
  'The first field owns its value; the second is owned by the host, which refuses odd digits.',
  {
    fields: [
      [
        ['label', 'Uncontrolled'],
        ['mask', '999'],
        ['default-value', '1'],
      ],
      [
        ['label', 'Controlled: even only'],
        ['mask', '999'],
      ],
    ],
    props: (_, i) => (i === 1 ? { value: '' } : {}),
    setup: (f) =>
      f[1]!.addEventListener('war-value-change', (e) => {
        const raw = (e as CustomEvent).detail.raw as string;
        if (/^[02468]*$/.test(raw))
          f[1]!.value = (e as CustomEvent).detail.value;
      }),
    readout: (f) => `controlled=[${f[1]!.value}]`,
    check: {
      run: async (f, lib) => {
        lib.warMaskedInputTestUtils.type(f[1]!, '2');
        await new Promise((r) => setTimeout(r, 0));
        lib.warMaskedInputTestUtils.type(f[1]!, '3');
        await new Promise((r) => setTimeout(r, 0));
      },
      expect: 'controlled=[2]',
    },
  },
);
