import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A04-F02',
  'Required and error states',
  'Required shows an error once the pad was visited.',
  {
    attributes: [['required', true]],
    setup: async ({ s, log, button }) => {
      button('Visit and leave', () => {
        s.touched = true;
      });
      button('Message', async () => {
        await s.updateComplete;
        log(s.validationText || 'valid');
      });
    },
    code: "button('Visit and leave', () => { s.touched = true; });\nbutton('Message', async () => { await s.updateComplete; log(s.validationText || \"valid\"); });",
  },
);
