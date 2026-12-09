import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A05-F07',
  'Counter and progress indicator',
  'Show the position as a number, dots or a bar.',
  {
    setup: ({ s, button }) => {
      for (const indicator of ['number', 'dots', 'bar', 'none'] as const)
        button(indicator, () => {
          s.indicator = indicator;
          s.open();
        });
    },
    code: "for (const indicator of ['number', 'dots', 'bar', 'none'] as const) button(indicator, () => { s.indicator = indicator; s.open(); });",
  },
);
