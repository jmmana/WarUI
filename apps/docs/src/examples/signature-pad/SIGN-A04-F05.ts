import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A04-F05',
  'Multiple signers and slots',
  'One pad per signer with name, role and status.',
  {
    setup: ({ s, log, button, make }) => {
      s.signer = 'Ada';
      s.label = 'Ada, tenant';
      const other = make();
      other.signer = 'Alan';
      other.label = 'Alan, owner';
      const status = () =>
        log(
          [s, other]
            .map((p) => `${p.signer}: ${p.isEmpty() ? 'waiting' : 'signed'}`)
            .join(', '),
        );
      for (const pad of [s, other]) pad.addEventListener('war-change', status);
      button('Ada signs', () => {
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
      });
    },
    code: "s.signer = 'Ada';\ns.label = 'Ada, tenant';\nconst other = make();\nother.signer = 'Alan';\nother.label = 'Alan, owner';\nconst status = () => log([s, other].map((p) => `${p.signer}: ${p.isEmpty() ? 'waiting' : 'signed'}`).join(', '));\nfor (const pad of [s, other]) pad.addEventListener('war-change', status);\nbutton('Ada signs', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });",
  },
);
