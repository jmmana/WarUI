import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A02-F09',
  'Smooth animation and inertia',
  'Zoom changes ease in; reduced motion turns the easing off.',
  {
    setup: ({ s, button }) => {
      button('Zoom in', () => s.zoomBy(1));
      button('Reduce motion', () => {
        s.motion = 'reduce';
      });
      button('Full motion', () => {
        s.motion = 'full';
      });
    },
    code: "button('Zoom in', () => s.zoomBy(1));\nbutton('Reduce motion', () => { s.motion = 'reduce'; });\nbutton('Full motion', () => { s.motion = 'full'; });",
  },
);
