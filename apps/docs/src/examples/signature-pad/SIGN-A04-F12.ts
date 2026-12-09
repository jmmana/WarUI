import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A04-F12',
  'Witness and counter-signing',
  'A witness signs a second pad linked to the first.',
  {
    setup: ({ s, log, make }) => {
      s.signer = 'Ada';
      s.label = 'Signer: Ada';
      const witness = make();
      witness.signer = 'Grace';
      witness.label = 'Witness: Grace';
      witness.readonly = true;
      s.addEventListener('war-change', () => {
        witness.readonly = s.isEmpty();
        log(s.isEmpty() ? 'witness waits' : 'witness can sign');
      });
    },
    code: "s.signer = 'Ada';\ns.label = 'Signer: Ada';\nconst witness = make();\nwitness.signer = 'Grace';\nwitness.label = 'Witness: Grace';\nwitness.readonly = true;\ns.addEventListener('war-change', () => { witness.readonly = s.isEmpty(); log(s.isEmpty() ? 'witness waits' : 'witness can sign'); });",
  },
);
