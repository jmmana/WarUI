import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A08-F11',
  'Concurrent and low-priority updates',
  'scheduler idle runs layout when the browser is idle; microtask runs it right after the current task.',
  {
    attributes: [['scheduler', 'idle']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Idle', () => {
        s.scheduler = 'idle';
        s.invalidate();
        log('idle');
      });
      button('Microtask', () => {
        s.scheduler = 'microtask';
        s.invalidate();
        log('microtask');
      });
      button('Frame', () => {
        s.scheduler = 'frame';
        s.invalidate();
        log('frame');
      });
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Idle', () => { s.scheduler = 'idle'; s.invalidate(); log('idle'); });\nbutton('Microtask', () => { s.scheduler = 'microtask'; s.invalidate(); log('microtask'); });\nbutton('Frame', () => { s.scheduler = 'frame'; s.invalidate(); log('frame'); });",
  },
);
