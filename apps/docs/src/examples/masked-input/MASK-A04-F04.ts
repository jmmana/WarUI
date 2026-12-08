import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A04-F04',
  'Async and remote validation',
  'The code is checked against a pretend server after a pause; outdated checks are cancelled.',
  {
    fields: [
      [
        ['mask', '999'],
        ['async-debounce', '300'],
      ],
    ],
    props: () => ({
      asyncValidator: (value: string) =>
        new Promise<string>((resolve) =>
          setTimeout(() => resolve(value === '404' ? 'Unknown code' : ''), 50),
        ),
    }),
    readout: ([f]) => `pending=${f!.pending} ${f!.errors.join()}`,
    check: {
      run: async ([f], lib) => {
        f!.testMode = true;
        await f!.updateComplete;
        lib.warMaskedInputTestUtils.type(f!, '404');
        await new Promise((r) => setTimeout(r, 120));
        return f!.errors.join();
      },
      expect: 'Unknown code',
    },
  },
);
