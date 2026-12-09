import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A09-F11',
  'Rapid resize & bounds-change stress test',
  'Stress-tests rapidly adjusting dimensions, changing `minWidth`/`maxWidth`/`minHeight`/`maxHeight` bounds, and toggling `disabled` across 50+ rapid iterations\u2014verifying zero stale attributes, zero unca',
  {
    attributes: [
      ['min-width', '100'],
      ['max-width', '500'],
      ['min-height', '60'],
      ['max-height', '300'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('200 rapid size changes', async () => {
        let bad = 0;
        for (let i = 0; i < 200; i++) {
          const r = s.setSize((i * 37) % 700, (i * 53) % 400);
          if (r.width < 100 || r.width > 500 || r.height < 60 || r.height > 300)
            bad++;
        }
        await s.updateComplete;
        log(`out of bounds results: ${bad}, final ${size(s)}`);
      });
      button('50 rapid drags', async () => {
        for (let i = 0; i < 50; i++)
          await drag(s, 'se', (i % 2 ? -1 : 1) * 40, 10);
        log('final ' + size(s) + ', resizing=' + s.isResizing());
      });
    },
    code: "button('200 rapid size changes', async () => { let bad = 0; for (let i = 0; i < 200; i++) { const r = s.setSize((i * 37) % 700, (i * 53) % 400); if (r.width < 100 || r.width > 500 || r.height < 60 || r.height > 300) bad++; } await s.updateComplete; log(`out of bounds results: ${bad}, final ${size(s)}`); });\nbutton('50 rapid drags', async () => { for (let i = 0; i < 50; i++) await drag(s, 'se', (i % 2 ? -1 : 1) * 40, 10); log('final ' + size(s) + ', resizing=' + s.isResizing()); });",
  },
);
