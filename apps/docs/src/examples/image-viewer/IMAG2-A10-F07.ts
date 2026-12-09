import { warImageViewerExample } from '../../lib/image-viewer-example.js';
import { picture } from '../../lib/sample-pictures.js';

export default warImageViewerExample(
  'IMAG2-A10-F07',
  'Server-side rendering and hydration',
  'Server markup is plain img elements that work without scripts; after hydration the viewer shows the same pictures.',
  {
    setup: ({ s, stage, doc, log, button }) => {
      // What a server sends: plain pictures inside the element, before any script ran.
      const host = doc.createElement('div');
      host.innerHTML = `<war-image-viewer label="Rendered on the server"><img src="${picture('One', 200)}" alt="One" data-caption="First"><img src="${picture('Two', 60)}" alt="Two"></war-image-viewer>`;
      s.replaceWith(host);
      const viewer = host.firstElementChild as typeof s;
      void viewer.updateComplete.then(() => {
        log(
          `hydrated: ${viewer.shown.length} images from markup, first "${viewer.current?.alt}"`,
        );
      });
      button('Check hydration', () =>
        log(
          `shadow root: ${viewer.shadowRoot !== null}, count ${viewer.shown.length}`,
        ),
      );
      void stage;
    },
    code: '<war-image-viewer><img src="a.jpg" alt="A"><img src="b.jpg" alt="B"></war-image-viewer>',
  },
);
