import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A04-F03',
  'Consent and agreement checkbox',
  'Drawing is locked until the consent box is ticked.',
  {
    attributes: [['consent', 'I agree to sign this document electronically.']],
    setup: ({ s, log, button }) => {
      button('Try to draw without consent', () =>
        log(
          s.consented
            ? 'consented'
            : s
                  .shadowRoot!.querySelector('svg')!
                  .getAttribute('aria-disabled') === 'true'
              ? 'locked'
              : 'open',
        ),
      );
      button('Tick consent', () => {
        s.consented = true;
      });
    },
    code: "button('Try to draw without consent', () => log(s.consented ? 'consented' : s.shadowRoot!.querySelector('svg')!.getAttribute('aria-disabled') === 'true' ? 'locked' : 'open'));\nbutton('Tick consent', () => { s.consented = true; });",
  },
);
