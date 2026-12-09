import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A06-F03',
  'Trace over a sample',
  'A faint sample to trace, with adjustable opacity.',
  {
    attributes: [['trace', 'M60 130 Q120 20 180 130 T300 110 T440 100']],
    setup: ({ s, button }) => {
      button('Fainter', () => {
        s.traceOpacity = 0.08;
      });
      button('Stronger', () => {
        s.traceOpacity = 0.5;
      });
    },
    code: "button('Fainter', () => { s.traceOpacity = 0.08; });\nbutton('Stronger', () => { s.traceOpacity = 0.5; });",
  },
);
