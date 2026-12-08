import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A09-F05',
  title: 'Bidirectional text',
  description:
    'Mixed-direction titles are isolated and truncated safely; the text is never changed.',
  expected: 'Compare the titles and the abbreviated taskbar.',
  windows: [
    {
      heading: 'Report (דוח) 2026 - very long final version',
      x: '10',
      y: '10',
    },
    { heading: 'تقرير Q4 (final)', x: '240', y: '80' },
  ],
  setup: ({ stage }) => {
    const bar = stage.ownerDocument.createElement('war-window-taskbar');
    bar.short = 14;
    stage.after(bar);
  },
});
