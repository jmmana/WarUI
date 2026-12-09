import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F10',
  'Direction Resolution (ltr / rtl / auto)',
  'Direction follows dir or the document.',
  {
    setup: ({ s, log, button }) => {
      for (const dir of ['rtl', 'ltr', 'auto'])
        button(dir, async () => {
          s.dir = dir;
          s.requestUpdate();
          await s.updateComplete;
          log(
            `${dir}: ${s.shadowRoot!.querySelector('.root')!.getAttribute('dir')}`,
          );
        });
    },
    code: "for (const dir of ['rtl', 'ltr', 'auto']) button(dir, async () => { s.dir = dir; s.requestUpdate(); await s.updateComplete; log(`${dir}: ${s.shadowRoot!.querySelector('.root')!.getAttribute('dir')}`); });",
  },
);
