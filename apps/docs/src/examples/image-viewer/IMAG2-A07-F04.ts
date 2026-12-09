import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A07-F04',
  'Screen-reader announcements',
  'Changes to the viewer are announced to screen readers.',
  {
    setup: ({ s, log, button }) => {
      s.announceLevel = 'verbose';
      s.addEventListener('war-announce', (event) =>
        log(
          `announced: ${(event as CustomEvent<{ message: string }>).detail.message}`,
        ),
      );
      button('Next image', () => {
        s.loop = true;
        s.next();
      });
    },
    code: "s.announceLevel = 'verbose';\ns.addEventListener('war-announce', (event) => log(`announced: ${(event as CustomEvent<{ message: string }>).detail.message}`));\nbutton('Next image', () => { s.loop = true; s.next(); });",
  },
);
