import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A11-F04',
  'Memory and cleanup',
  'Removing and re-adding the field many times keeps it working and stops its timers.',
  {
    fields: [
      [
        ['mask', '999'],
        ['default-value', '12'],
      ],
    ],
    buttons: [
      [
        'Detach and attach 200 times',
        ([f]) => {
          const parent = f!.parentElement!;
          const next = f!.nextSibling;
          for (let i = 0; i < 200; i++) {
            f!.remove();
            parent.insertBefore(f!, next);
          }
          return `still ${f!.value}`;
        },
      ],
    ],
    check: {
      run: ([f], lib) => {
        const parent = f!.parentElement!;
        for (let i = 0; i < 200; i++) {
          f!.remove();
          parent.prepend(f!);
        }
        lib.warMaskedInputTestUtils.type(f!, '3');
        return f!.value;
      },
      expect: '123',
    },
  },
);
