import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A06-F08',
  'Persistence and drafts',
  'The draft is saved in this browser under your key, restored on return, expires and is never kept for secret fields.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['persist-key', 'war-demo-draft'],
        ['draft-ttl', '60000'],
      ],
    ],
    buttons: [
      [
        'Forget draft',
        ([f]) => {
          f!.clearDraft();
          f!.setValue('');
        },
      ],
      ['Show stored', () => String(localStorage.getItem('war-demo-draft'))],
    ],
    readout: state,
    check: {
      type: '123',
      run: () => {
        const saved = String(localStorage.getItem('war-demo-draft'));
        localStorage.clear();
        return saved;
      },
      expect: '"value":"123"',
    },
  },
);
