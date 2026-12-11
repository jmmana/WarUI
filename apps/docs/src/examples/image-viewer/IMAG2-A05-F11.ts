import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A05-F11',
  'Slide and presentation export',
  'Exports the images and captions as a printable page in the chosen layout, generated in the browser.',
  {
    setup: ({ s, button, log }) => {
      for (const layout of ['one-per-page', 'two-up', 'contact-sheet'] as const)
        button(`Export ${layout}`, () => {
          const html = s.exportSlides(layout);
          log(`${layout}: ${html.length} characters, ${s.shown.length} slides`);
          const link = document.createElement('a');
          link.href = URL.createObjectURL(
            new Blob([html], { type: 'text/html' }),
          );
          link.download = `slides-${layout}.html`;
          link.click();
        });
    },
    code: "const html = s.exportSlides('two-up'); // a complete HTML page with captions",
  },
);
