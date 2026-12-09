import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A10-F08',
  'Typed API and events',
  'Properties, methods and event details are typed.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-change', (event) =>
        log(
          JSON.stringify(
            (event as CustomEvent<Record<string, unknown>>).detail,
          ),
        ),
      );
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
      button('getState()', () => log(JSON.stringify(s.getState())));
    },
    code: "s.addEventListener('war-change', (event) => log(JSON.stringify((event as CustomEvent<Record<string, unknown>>).detail)));\nbutton('Sign', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });\nbutton('getState()', () => log(JSON.stringify(s.getState())));",
  },
);
