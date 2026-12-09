import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A02-F04',
  'Signature line and guides',
  'A baseline, an x and a Sign here label guide the signer and are never exported.',
  {
    attributes: [['signature-line', true]],
    setup: async ({ s, log, button }) => {
      button('Exported text', async () => {
        await s.updateComplete;
        log(`label exported: ${s.toSVG().includes('Sign here')}`);
      });
    },
    code: "button('Exported text', async () => { await s.updateComplete; log(`label exported: ${s.toSVG().includes('Sign here')}`); });",
  },
);
