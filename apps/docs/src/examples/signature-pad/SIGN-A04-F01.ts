import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A04-F01',
  'Native form participation',
  'The pad submits its value under its name and resets with the form.',
  {
    setup: async ({ s, stage, log, button, el }) => {
      const form = el('form') as HTMLFormElement;
      stage.append(form);
      s.name = 'signature';
      form.append(s);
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
      button('Submit', async () => {
        await s.updateComplete;
        log(
          `submits ${String(new FormData(form).get('signature')).slice(0, 80)}`,
        );
      });
      button('Reset form', () => form.reset());
    },
    code: "const form = el('form') as HTMLFormElement;\nstage.append(form);\ns.name = 'signature';\nform.append(s);\nbutton('Sign', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });\nbutton('Submit', async () => { await s.updateComplete; log(`submits ${String(new FormData(form).get('signature')).slice(0, 80)}`); });\nbutton('Reset form', () => form.reset());",
  },
);
