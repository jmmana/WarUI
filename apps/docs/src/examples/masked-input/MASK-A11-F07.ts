import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A11-F07',
  'Error boundaries and recovery',
  'A host function that throws is contained: the field keeps working, shows the error, reports it and can retry.',
  {
    fields: [[['mask', '99']]],
    props: () => ({
      validators: [
        () => {
          throw new Error('Rule service failed');
        },
      ],
    }),
    setup: ([f], _, { report }) =>
      f!.addEventListener('war-error', (e) =>
        report(`reported: ${(e as CustomEvent).detail.message}`),
      ),
    buttons: [['Retry', ([f]) => f!.retry()]],
    check: { type: '12', expect: 'reported: Rule service failed' },
  },
);
