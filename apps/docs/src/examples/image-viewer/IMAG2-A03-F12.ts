import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A03-F12',
  'Navigation from outside',
  'Code outside drives the viewer and hears every move.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-change', () => log(`now ${s.current?.alt}`));
      for (const n of [0, 1, 2]) button(`Go to ${n + 1}`, () => s.go(n));
    },
    code: "s.addEventListener('war-change', () => log(`now ${s.current?.alt}`));\nfor (const n of [0, 1, 2]) button(`Go to ${n + 1}`, () => s.go(n));",
  },
);
