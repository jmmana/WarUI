import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F14',
  'Snapshot and restore of item order',
  'Captures the current order and packing-related state so that a previous arrangement can be restored later, useful for undo stacks or saved user layouts.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      let saved = s.snapshot();
      button('Save snapshot', () => {
        saved = s.snapshot();
        log('saved ' + saved.order.slice(0, 5).join(',') + '...');
      });
      button('Shuffle', () => {
        s.sortBy = 'height';
        s.sortDirection = 'desc';
        s.reorder(0, 5);
        s.layout();
        log(s.snapshot().order.slice(0, 5).join(','));
      });
      button('Restore', () => {
        s.restore(saved);
        log('restored ' + s.snapshot().order.slice(0, 5).join(','));
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlet saved = s.snapshot();\nbutton('Save snapshot', () => { saved = s.snapshot(); log('saved ' + saved.order.slice(0, 5).join(',') + '...'); });\nbutton('Shuffle', () => { s.sortBy = 'height'; s.sortDirection = 'desc'; s.reorder(0, 5); s.layout(); log(s.snapshot().order.slice(0, 5).join(',')); });\nbutton('Restore', () => { s.restore(saved); log('restored ' + s.snapshot().order.slice(0, 5).join(',')); });",
  },
);
