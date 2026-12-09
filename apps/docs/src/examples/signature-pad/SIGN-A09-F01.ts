import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A09-F01',
  'Right-to-left mirroring',
  'In a right-to-left page the layout mirrors.',
  {
    attributes: [['dir', 'rtl']],
    setup: async ({ s, log, button }) => {
      button('Right to left', async () => {
        s.dir = 'rtl';
        s.locale = 'ar';
        await s.updateComplete;
        log(`dir ${s.shadowRoot!.querySelector('.kit')!.getAttribute('dir')}`);
      });
      button('Left to right', () => {
        s.dir = 'ltr';
        s.locale = 'en';
      });
    },
    code: "button('Right to left', async () => { s.dir = 'rtl'; s.locale = 'ar'; await s.updateComplete; log(`dir ${s.shadowRoot!.querySelector('.kit')!.getAttribute('dir')}`); });\nbutton('Left to right', () => { s.dir = 'ltr'; s.locale = 'en'; });",
  },
);
