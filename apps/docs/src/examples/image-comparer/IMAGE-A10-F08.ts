import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A10-F08',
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
      button('Move divider', () => {
        s.setPosition(s.position === 70 ? 30 : 70);
      });
      button('getState()', () => log(JSON.stringify(s.getState())));
    },
    code: "s.addEventListener('war-change', (event) => log(JSON.stringify((event as CustomEvent<Record<string, unknown>>).detail)));\nbutton('Move divider', () => { s.setPosition(s.position === 70 ? 30 : 70); });\nbutton('getState()', () => log(JSON.stringify(s.getState())));",
  },
);
