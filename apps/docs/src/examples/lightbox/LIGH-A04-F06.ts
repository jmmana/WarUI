import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A04-F06',
  'Double-tap behaviour options',
  'Double tap zooms further, toggles or does nothing.',
  {
    setup: ({ s, log, button }) => {
      for (const doubleTap of ['zoom', 'toggle', 'none'] as const)
        button(doubleTap, () => {
          s.doubleTap = doubleTap;
          s.open();
          log(`double tap: ${doubleTap}`);
        });
    },
    code: "for (const doubleTap of ['zoom', 'toggle', 'none'] as const) button(doubleTap, () => { s.doubleTap = doubleTap; s.open(); log(`double tap: ${doubleTap}`); });",
  },
);
