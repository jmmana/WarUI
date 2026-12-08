import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A05-F04',
  title: 'Media viewer window',
  description:
    'Zoom, rotate, aspect-locked resizing and fullscreen around host media.',
  expected: 'Zoom and rotate the drawing.',
  windows: [{ open: false }],
  setup: ({ stage, button }) => {
    button('View image', async () => {
      const { viewerWindow } = await import('@warlockcode/warui');
      const holder = stage.ownerDocument.createElement('div');
      holder.innerHTML =
        '<svg viewBox="0 0 100 60" width="100%" role="img" aria-label="Landscape"><path d="M0 60 30 20 50 45 70 10 100 60Z" fill="currentColor"/></svg>';
      viewerWindow({
        media: holder,
        container: stage,
        heading: 'Photo',
        boundary: 'parent',
        width: '400',
        height: '300',
      });
    });
  },
});
