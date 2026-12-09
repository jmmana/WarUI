import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A06-F09',
  'Events and imperative API',
  'Events report every change and methods drive it.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-zoom', (event) =>
        log(`zoom ${(event as CustomEvent<{ zoom: number }>).detail.zoom}`),
      );
      button('next()', () => s.next());
      button('zoomBy(1)', () => s.zoomBy(1));
      button('getState()', () => log(JSON.stringify(s.getState())));
    },
    code: "s.addEventListener('war-zoom', (event) => log(`zoom ${(event as CustomEvent<{ zoom: number }>).detail.zoom}`));\nbutton('next()', () => s.next());\nbutton('zoomBy(1)', () => s.zoomBy(1));\nbutton('getState()', () => log(JSON.stringify(s.getState())));",
  },
);
