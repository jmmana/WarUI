import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A05-F12',
  'Collection state and sync',
  'persist-key keeps position and marks; war-mark lets you sync them.',
  {
    attributes: [
      ['editable', true],
      ['persist-key', 'war-demo-album'],
    ],
    setup: ({ s, log, button, make }) => {
      s.addEventListener('war-mark', (event) =>
        log(
          `send to server: ${JSON.stringify((event as CustomEvent).detail).slice(0, 60)}`,
        ),
      );
      button('Reload', () => {
        const again = make({ 'persist-key': 'war-demo-album' });
        again.label = 'Restored';
        again.editable = true;
      });
    },
    code: "s.addEventListener('war-mark', (event) => log(`send to server: ${JSON.stringify((event as CustomEvent).detail).slice(0, 60)}`));\nbutton('Reload', () => { const again = make({ 'persist-key': 'war-demo-album' }); again.label = 'Restored'; again.editable = true; });",
  },
);
