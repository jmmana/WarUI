import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F07',
  'Numbering Schemes',
  'Numbers, letters, Roman or Chinese numerals, or none.',
  {
    setup: ({ s, log, button }) => {
      const markers = () =>
        log(
          [...s.shadowRoot!.querySelectorAll('.marker')]
            .map((m) => m.textContent!.replace(/\s+/g, '') || '·')
            .join(' '),
        );
      for (const scheme of [
        'decimal',
        'alpha',
        'roman',
        'cjk',
        'none',
      ] as const)
        button(scheme, async () => {
          s.numbering = scheme;
          await s.updateComplete;
          markers();
        });
    },
    code: "const markers = () => log([...s.shadowRoot!.querySelectorAll('.marker')].map((m) => m.textContent!.replace(/\\s+/g, '') || '·').join(' '));\nfor (const scheme of ['decimal', 'alpha', 'roman', 'cjk', 'none'] as const) button(scheme, async () => { s.numbering = scheme; await s.updateComplete; markers(); });",
  },
);
