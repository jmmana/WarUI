import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A10-F12',
  'Testing utilities per framework',
  'warTestUtils drive the field in any runner.',
  {
    fields: [
      [
        ['label', 'Test utils'],
        ['value', '1'],
      ],
    ],
    actions: [
      [
        'Run: type 42 and blur',
        async (f) => {
          const { warNumericTestUtils } = await import('@warlockcode/warui');
          await warNumericTestUtils.interact(f[0] as never, ['42']);
          f[0]!.dataset.result = String(f[0]!.value);
        },
      ],
    ],
    readout: (f) =>
      `value after interact(): ${f[0]!.dataset.result ?? 'not run'}`,
  },
);
