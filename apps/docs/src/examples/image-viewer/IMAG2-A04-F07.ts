import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A04-F07',
  'Overlay controls and gestures',
  'Your controls sit over the image; gestures still work.',
  {
    setup: ({ s, button, el }) => {
      const over = el('button', 'Zoom here', {
        type: 'button',
        slot: 'overlay',
        style: 'position:absolute;top:.5rem;right:.5rem',
      });
      over.addEventListener('pointerdown', (event) => event.stopPropagation());
      over.addEventListener('click', () => s.zoomBy(1));
      s.append(over);
      button('Fit', () => s.reset());
    },
    code: "const over = el('button', 'Zoom here', { type: 'button', slot: 'overlay', style: 'position:absolute;top:.5rem;right:.5rem' });\nover.addEventListener('pointerdown', (event) => event.stopPropagation());\nover.addEventListener('click', () => s.zoomBy(1));\ns.append(over);\nbutton('Fit', () => s.reset());",
  },
);
