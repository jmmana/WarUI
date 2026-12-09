import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A08-F10',
  'Custom templates and slots',
  'A slot replaces built-in text with your own markup.',
  {
    setup: ({ s, el }) => {
      s.items = [{ src: 'missing.png', alt: 'Missing' }];
      s.append(el('em', 'This photo has gone fishing', { slot: 'broken' }));
    },
    code: "s.items = [{ src: 'missing.png', alt: 'Missing' }];\ns.append(el('em', 'This photo has gone fishing', { slot: 'broken' }));",
  },
);
