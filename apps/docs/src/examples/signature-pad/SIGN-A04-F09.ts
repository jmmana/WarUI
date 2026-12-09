import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A04-F09',
  'Busy and submission states',
  'The pad is locked while submitting and reports success or failure.',
  {
    setup: ({ s, log, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      const send = (ok: boolean) => {
        s.busy = true;
        log('sending');
        setTimeout(() => {
          s.busy = false;
          s.error = ok ? '' : 'The server did not accept it.';
          log(ok ? 'saved' : 'failed');
        }, 500);
      };
      button('Submit', () => send(true));
      button('Submit and fail', () => send(false));
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nconst send = (ok: boolean) => { s.busy = true; log('sending'); setTimeout(() => { s.busy = false; s.error = ok ? '' : 'The server did not accept it.'; log(ok ? 'saved' : 'failed'); }, 500); };\nbutton('Submit', () => send(true));\nbutton('Submit and fail', () => send(false));",
  },
);
