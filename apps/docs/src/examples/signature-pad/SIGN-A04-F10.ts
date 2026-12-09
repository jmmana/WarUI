import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A04-F10',
  'Dirty, touched and pristine flags',
  'empty, dirty and touched flags tell a form when to show errors.',
  {
    setup: async ({ s, log, button }) => {
      button('Sign', () => {
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
      });
      button('Flags', async () => {
        await s.updateComplete;
        log(`empty ${s.empty}, dirty ${s.dirty}, touched ${s.touched}`);
      });
    },
    code: "button('Sign', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });\nbutton('Flags', async () => { await s.updateComplete; log(`empty ${s.empty}, dirty ${s.dirty}, touched ${s.touched}`); });",
  },
);
