import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A10-F08',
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
      button('Next image', () => {
        s.loop = true;
        s.next();
      });
      button('getState()', () => log(JSON.stringify(s.getState())));
    },
    code: "s.addEventListener('war-change', (event) => log(JSON.stringify((event as CustomEvent<Record<string, unknown>>).detail)));\nbutton('Next image', () => { s.loop = true; s.next(); });\nbutton('getState()', () => log(JSON.stringify(s.getState())));",
  },
);
