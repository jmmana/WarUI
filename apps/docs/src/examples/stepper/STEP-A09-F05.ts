import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F05',
  'Custom Marker Formatter (Alphabetic, Roman, Ideographic)',
  'Letters, Roman or Chinese numerals, or your own function.',
  {
    setup: ({ s, log, button }) => {
      const marks = () =>
        log(
          [...s.shadowRoot!.querySelectorAll('.marker')]
            .map((m) => m.textContent!.trim())
            .join(' '),
        );
      for (const scheme of ['alpha', 'roman', 'cjk'] as const)
        button(scheme, async () => {
          s.numbering = scheme;
          await s.updateComplete;
          marks();
        });
      button('Custom', async () => {
        s.numbering = 'decimal';
        s.markerFormat = (n) => '*'.repeat(n);
        await s.updateComplete;
        marks();
      });
    },
    code: "const marks = () => log([...s.shadowRoot!.querySelectorAll('.marker')].map((m) => m.textContent!.trim()).join(' '));\nfor (const scheme of ['alpha', 'roman', 'cjk'] as const) button(scheme, async () => { s.numbering = scheme; await s.updateComplete; marks(); });\nbutton('Custom', async () => { s.numbering = 'decimal'; s.markerFormat = (n) => '*'.repeat(n); await s.updateComplete; marks(); });",
  },
);
