import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A02-F03',
  'Paste and drop normalisation',
  'Formatted or messy pasted text is cleaned to fit, and the event reports what was kept.',
  {
    fields: [[['mask', '999-999-9999']]],
    setup: ([f], _, { report }) =>
      f!.addEventListener('war-paste', (e) =>
        report(`kept=${(e as CustomEvent).detail.kept}`),
      ),
    check: {
      run: ([f]) => {
        const data = new DataTransfer();
        data.setData('text/plain', 'tel: 555.010.1234');
        f!.inputElement!.dispatchEvent(
          new ClipboardEvent('paste', { clipboardData: data, bubbles: true }),
        );
      },
      expect: 'kept=555-010-1234',
    },
  },
);
