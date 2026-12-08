import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A04-F07',
  'Copy and cut protections',
  'Choose what copy and cut give: the masked text, the raw characters or nothing, with a notice.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['default-value', '123-456'],
      ],
    ],
    controls: [
      {
        name: 'policy',
        label: 'Copy policy',
        type: 'select',
        default: 'none',
        options: ['masked', 'raw', 'none'].map((v) => ({ value: v, label: v })),
      },
    ],
    props: (v) => ({ copyPolicy: String(v['policy']) as 'none' }),
    setup: ([f], _, { report }) =>
      f!.addEventListener('copy', () =>
        report(part(f!, 'mask-announcer') || 'copied'),
      ),
    check: {
      run: async ([f]) => {
        f!.select();
        f!.inputElement!.dispatchEvent(
          new ClipboardEvent('copy', {
            bubbles: true,
            cancelable: true,
            clipboardData: new DataTransfer(),
          }),
        );
        await f!.updateComplete;
        return part(f!, 'mask-announcer');
      },
      expect: 'Copying is not allowed',
    },
  },
);
